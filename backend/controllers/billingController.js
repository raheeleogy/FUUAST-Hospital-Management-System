const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Patient = require('../models/Patient');
const { generateCode } = require('../utils/generateId');
const { createNotification, logActivity } = require('../services/notificationService');

// GET /api/billing/invoices
const getInvoices = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (req.user.role === 'Patient') {
      const patient = await Patient.findOne({ $or: [{ user: req.user._id }, { email: req.user.email }] });
      if (!patient) return res.json([]);
      filter.patient = patient._id;
    }

    if (status && status !== 'All') filter.paymentStatus = status;
    if (search) {
      filter.$or = [
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { patientName: { $regex: search, $options: 'i' } },
      ];
    }

    const invoices = await Invoice.find(filter)
      .populate('patient', 'patientId fullName phone email address')
      .populate('appointment', 'appointmentRef appointmentDate')
      .sort({ createdAt: -1 });

    res.json(invoices);
  } catch (error) {
    next(error);
  }
};

// POST /api/billing/invoices
const createInvoice = async (req, res, next) => {
  try {
    const {
      patient,
      appointment,
      consultationCharges = 0,
      laboratoryCharges = 0,
      medicineCharges = 0,
      otherCharges = 0,
      discount = 0,
      paidAmount = 0,
      paymentMethod = 'Cash',
      notes = '',
    } = req.body;

    if (!patient) return res.status(400).json({ message: 'Patient is required for invoice' });

    const patientRecord = await Patient.findById(patient);
    if (!patientRecord) return res.status(404).json({ message: 'Patient not found' });

    const c = Number(consultationCharges) || 0;
    const l = Number(laboratoryCharges) || 0;
    const m = Number(medicineCharges) || 0;
    const o = Number(otherCharges) || 0;
    const d = Number(discount) || 0;
    const totalAmount = Math.max(0, c + l + m + o - d);
    const initialPaid = Math.min(totalAmount, Math.max(0, Number(paidAmount) || 0));

    let paymentStatus = 'Unpaid';
    if (initialPaid >= totalAmount && totalAmount > 0) paymentStatus = 'Paid';
    else if (initialPaid > 0) paymentStatus = 'Partially Paid';

    const invoiceNumber = await generateCode(Invoice, 'invoiceNumber', 'BILL', true);

    const invoice = await Invoice.create({
      invoiceNumber,
      patient: patientRecord._id,
      patientName: patientRecord.fullName,
      appointment: appointment || null,
      consultationCharges: c,
      laboratoryCharges: l,
      medicineCharges: m,
      otherCharges: o,
      discount: d,
      totalAmount,
      paidAmount: initialPaid,
      paymentStatus,
      notes,
      createdBy: req.user._id,
    });

    if (initialPaid > 0) {
      await Payment.create({
        invoice: invoice._id,
        invoiceNumber,
        patient: patientRecord._id,
        amount: initialPaid,
        paymentMethod,
        receivedBy: req.user._id,
        notes: 'Initial payment on invoice generation',
      });
    }

    await createNotification({
      recipientUser: patientRecord.user || null,
      recipientEmail: patientRecord.email,
      targetRole: 'Patient',
      title: `Invoice Generated (${invoiceNumber})`,
      message: `An invoice of PKR ${totalAmount} has been generated. Status: ${paymentStatus}.`,
      type: 'Billing',
    });

    await logActivity({
      user: req.user,
      action: 'Invoice Generated',
      module: 'Billing',
      details: `${invoiceNumber} for ${patientRecord.fullName} (PKR ${totalAmount})`,
    });

    const populated = await Invoice.findById(invoice._id).populate(
      'patient',
      'patientId fullName phone email'
    );
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// POST /api/billing/invoices/:id/pay
const recordPayment = async (req, res, next) => {
  try {
    const { amount, paymentMethod, transactionRef, notes } = req.body;
    const payAmount = Number(amount);

    if (!payAmount || payAmount <= 0) {
      return res.status(400).json({ message: 'Valid positive payment amount is required' });
    }

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

    const remaining = Math.max(0, invoice.totalAmount - invoice.paidAmount);
    if (payAmount > remaining) {
      return res.status(400).json({
        message: `Payment exceeds remaining balance of PKR ${remaining}`,
      });
    }

    invoice.paidAmount += payAmount;
    if (invoice.paidAmount >= invoice.totalAmount) {
      invoice.paymentStatus = 'Paid';
    } else if (invoice.paidAmount > 0) {
      invoice.paymentStatus = 'Partially Paid';
    }
    await invoice.save();

    const payment = await Payment.create({
      invoice: invoice._id,
      invoiceNumber: invoice.invoiceNumber,
      patient: invoice.patient,
      amount: payAmount,
      paymentMethod: paymentMethod || 'Cash',
      transactionRef: transactionRef || '',
      receivedBy: req.user._id,
      notes: notes || '',
    });

    await logActivity({
      user: req.user,
      action: 'Payment Recorded',
      module: 'Billing',
      details: `PKR ${payAmount} recorded for ${invoice.invoiceNumber}`,
    });

    res.json({ message: 'Payment recorded successfully', invoice, payment });
  } catch (error) {
    next(error);
  }
};

// GET /api/billing/payments
const getPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate('patient', 'patientId fullName')
      .populate('receivedBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(150);
    res.json(payments);
  } catch (error) {
    next(error);
  }
};

module.exports = { getInvoices, createInvoice, recordPayment, getPayments };
