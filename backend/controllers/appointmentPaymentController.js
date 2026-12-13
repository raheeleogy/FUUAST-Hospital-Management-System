
const Appointment = require('../models/Appointment');
const AppointmentPayment = require('../models/AppointmentPayment');
const { createNotification, logActivity } = require('../services/notificationService');
const { sendPaymentStatusEmail } = require('../services/emailService');

const getPaymentInstructions = async (req, res) => {
  // These are public deposit instructions supplied by the hospital.
  // Environment variables can override them in local or production deployments.
  const enabledMethods = (process.env.ENABLED_PAYMENT_METHODS || 'Easypaisa,Bank Transfer')
    .split(',')
    .map((method) => method.trim())
    .filter(Boolean);

  res.json({
    hospitalName: 'Fuuast Medical Inventry',
    accountName: 'Fuuast Medical Inventry',
    enabledMethods,
    easypaisa: {
      accountTitle: process.env.EASYPAISA_ACCOUNT_TITLE || 'Fuuast Medical Inventry',
      accountHolderName: process.env.EASYPAISA_ACCOUNT_HOLDER || 'Muhammad Raheel Abbas',
      accountNumber: process.env.EASYPAISA_ACCOUNT_NUMBER || '03444649966',
    },
    jazzcash: {
      accountTitle: process.env.JAZZCASH_ACCOUNT_TITLE || 'Fuuast Medical Inventry',
      accountHolderName: process.env.JAZZCASH_ACCOUNT_HOLDER || 'M. Raheel Abbas',
      accountNumber: process.env.JAZZCASH_ACCOUNT_NUMBER || '03444649966',
    },
    bank: {
      bankName: process.env.BANK_NAME || 'Mashreq Bank Limited',
      accountTitle: process.env.BANK_ACCOUNT_TITLE || 'Fuuast Medical Inventry',
      accountHolderName: process.env.BANK_ACCOUNT_HOLDER || 'Muhammad Raheel Abbas',
      accountNumber: process.env.BANK_ACCOUNT_NUMBER || '089200053380',
      iban: process.env.BANK_IBAN || '',
    },
    note: 'Transfer the exact consultation fee and enter the transaction reference. Your booking remains pending until hospital staff verify the payment.',
  });
};

const updateAppointmentPaymentStatus = async (req, res, next) => {
  try {
    const { status, remarks = '' } = req.body;

    if (!['Verified', 'Rejected'].includes(status)) {
      return res.status(400).json({
        message: 'Payment status must be Verified or Rejected.',
      });
    }

    const appointment = await Appointment.findById(req.params.id)
      .populate('doctor', 'fullName')
      .populate('department', 'name');

    if (!appointment || !appointment.paymentRequired || !appointment.payment) {
      return res.status(404).json({
        message: 'Manual payment record was not found.',
      });
    }

    const payment = await AppointmentPayment.findById(appointment.payment);

    if (!payment) {
      return res.status(404).json({
        message: 'Payment record was not found.',
      });
    }

    if (appointment.status !== 'Pending') {
      return res.status(400).json({
        message: 'Payment can only be reviewed while the appointment is pending.',
      });
    }

    // Update payment status
    payment.status = status;
    payment.adminRemarks = String(remarks).trim().slice(0, 500);
    payment.verifiedBy = req.user._id;
    payment.verifiedAt = new Date();

    await payment.save();

    // Check whether SMTP email is configured
    const emailConfigured = Boolean(
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
    );

    // Prepare email data for background processing
    const emailPayload = {
      to: appointment.email,
      patientName: appointment.patientName,
      appointmentRef: appointment.appointmentRef,
      amount: payment.amount,
      paymentMethod: payment.paymentMethod,
      status,
      remarks: payment.adminRemarks,
    };

    // Create in-app notification for patient
    await createNotification({
      recipientUser: appointment.user || null,
      recipientEmail: appointment.email,
      targetRole: 'Patient',
      title: `Payment ${status} (${appointment.appointmentRef})`,
      message: status === 'Verified'
        ? `Your payment for ${appointment.appointmentRef} has been verified. Your appointment is awaiting final approval.`
        : `Your payment for ${appointment.appointmentRef} was rejected. ${payment.adminRemarks}`,
      type: 'Payment',
    });

    // Record admin activity
    await logActivity({
      user: req.user,
      action: `Appointment Payment ${status}`,
      module: 'Appointments',
      details: `${appointment.appointmentRef} payment marked ${status}`,
    });

    // Send response without waiting for email
    res.json({
      message: `Payment ${status.toLowerCase()} successfully.`,
      payment: {
        _id: payment._id,
        amount: payment.amount,
        paymentMethod: payment.paymentMethod,
        transactionId: payment.transactionId,
        status: payment.status,
        adminRemarks: payment.adminRemarks,
        verifiedAt: payment.verifiedAt,
      },
      emailResult: {
        sent: false,
        configured: emailConfigured,
        queued: emailConfigured,
      },
    });

    // Send payment email independently in the background
    if (emailConfigured) {
      setImmediate(() => {
        sendPaymentStatusEmail(emailPayload)
          .catch((error) => {
            console.error(
              '[Payment Email Background Error]:',
              error.message
            );
          });
      });
    }

  } catch (error) {
    next(error);
  }
};

const getAppointmentPaymentReceipt = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment || !appointment.payment) {
      return res.status(404).json({
        message: 'Payment receipt not found.',
      });
    }

    const payment = await AppointmentPayment.findById(appointment.payment)
      .select('+receiptData');

    if (!payment) {
      return res.status(404).json({
        message: 'Payment receipt not found.',
      });
    }

    res.json({
      receiptName: payment.receiptName,
      receiptMimeType: payment.receiptMimeType,
      receiptData: payment.receiptData,
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPaymentInstructions,
  updateAppointmentPaymentStatus,
  getAppointmentPaymentReceipt,
};
