const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');
const AppointmentPayment = require('../models/AppointmentPayment');
const { generateCode } = require('../utils/generateId');
const { sendAppointmentStatusEmail } = require('../services/emailService');
const { createNotification, logActivity } = require('../services/notificationService');

// POST /api/appointments (Public, Patient, Receptionist, Admin)
const createAppointment = async (req, res, next) => {
  try {
    const {
      patientName,
      email,
      phone,
      gender,
      age,
      department,
      doctor,
      appointmentDate,
      preferredTime,
      reason,
      patientId,
      paymentMethod,
      transactionId,
      receiptName,
      receiptMimeType,
      receiptData,
    } = req.body;

    if (
      !patientName ||
      !email ||
      !phone ||
      !gender ||
      !age ||
      !department ||
      !doctor ||
      !appointmentDate ||
      !preferredTime ||
      !reason
    ) {
      return res.status(400).json({ message: 'Please fill in all required appointment fields' });
    }

    // Validate appointment date is today or in the future
    const selectedDate = new Date(appointmentDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (isNaN(selectedDate.getTime()) || selectedDate < today) {
      return res.status(400).json({ message: 'Appointment date cannot be in the past' });
    }

    const doctorRecord = await Doctor.findById(doctor).populate('department', 'name');
    if (!doctorRecord || !doctorRecord.isActive) {
      return res.status(404).json({ message: 'Selected doctor is unavailable' });
    }

    const departmentRecord = await Department.findById(department);
    if (!departmentRecord) {
      return res.status(404).json({ message: 'Selected department was not found' });
    }

    // Public/patient bookings require a manual payment submission. Staff-created
    // appointments remain supported by the existing internal workflow.
    const paymentRequired = !req.user || !['Admin', 'Receptionist'].includes(req.user.role);
    if (paymentRequired) {
      if (!Number.isFinite(Number(doctorRecord.consultationFee)) || Number(doctorRecord.consultationFee) < 1) {
        return res.status(400).json({ message: 'The selected doctor does not have a valid consultation fee configured.' });
      }
      if (!paymentMethod || !transactionId || !receiptName || !receiptMimeType || !receiptData) {
        return res.status(400).json({
          message: 'Payment method, transaction ID and payment receipt are required before booking.',
        });
      }
      const allowedMethods = ['Easypaisa', 'JazzCash', 'Bank Transfer'];
      const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
      if (!allowedMethods.includes(paymentMethod)) {
        return res.status(400).json({ message: 'Please select a valid payment method.' });
      }
      if (!allowedMimeTypes.includes(receiptMimeType)) {
        return res.status(400).json({ message: 'Receipt must be JPG, PNG, WEBP or PDF.' });
      }
      if (typeof receiptData !== 'string' || !receiptData.startsWith(`data:${receiptMimeType};base64,`)) {
        return res.status(400).json({ message: 'Payment receipt file is invalid.' });
      }
      const base64Part = receiptData.split(',')[1] || '';
      if (!base64Part || Buffer.byteLength(base64Part, 'base64') > 2 * 1024 * 1024) {
        return res.status(400).json({ message: 'Payment receipt must be 2 MB or smaller.' });
      }
      if (String(transactionId).trim().length < 4 || String(transactionId).trim().length > 100) {
        return res.status(400).json({ message: 'Please enter a valid transaction ID.' });
      }
      const duplicateTransaction = await AppointmentPayment.findOne({
        transactionId: String(transactionId).trim(),
      });
      if (duplicateTransaction) {
        return res.status(409).json({ message: 'This transaction ID has already been submitted.' });
      }
    }

    // Link existing patient profile if available
    let linkedPatient = null;
    if (patientId) {
      linkedPatient = await Patient.findById(patientId);
    } else {
      linkedPatient = await Patient.findOne({ email: email.toLowerCase().trim() });
    }

    const appointmentRef = await generateCode(Appointment, 'appointmentRef', 'APT', true);

    const appointment = await Appointment.create({
      appointmentRef,
      patient: linkedPatient ? linkedPatient._id : null,
      user: req.user ? req.user._id : null,
      patientName: patientName.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      gender,
      age: Number(age),
      department,
      doctor,
      appointmentDate: selectedDate,
      preferredTime,
      reason: reason.trim(),
      paymentRequired,
      status: 'Pending',
      createdBy: req.user ? req.user._id : null,
    });

    if (paymentRequired) {
      try {
        const payment = await AppointmentPayment.create({
          appointment: appointment._id,
          appointmentRef,
          patientName: patientName.trim(),
          patientEmail: email.toLowerCase().trim(),
          amount: Number(doctorRecord.consultationFee),
          paymentMethod,
          transactionId: String(transactionId).trim(),
          receiptName: String(receiptName).trim().slice(0, 180),
          receiptMimeType,
          receiptData,
          status: 'Pending Verification',
        });
        appointment.payment = payment._id;
        await appointment.save();
      } catch (paymentError) {
        await Appointment.findByIdAndDelete(appointment._id);
        throw paymentError;
      }
    }

    const populated = await Appointment.findById(appointment._id)
      .populate('payment', 'amount paymentMethod transactionId status createdAt')
      .populate('doctor', 'fullName specialization consultationFee')
      .populate('department', 'name code');

    await createNotification({
      targetRole: 'Admin',
      title: 'New Appointment Request',
      message: `${patientName} requested an appointment (${appointmentRef}) with ${doctorRecord.fullName}.`,
      type: 'Appointment',
    });
    await createNotification({
      targetRole: 'Receptionist',
      title: 'New Appointment Request',
      message: `${patientName} requested an appointment (${appointmentRef}) with ${doctorRecord.fullName}.`,
      type: 'Appointment',
    });

    await logActivity({
      user: req.user || null,
      action: 'Appointment Booked',
      module: 'Appointments',
      details: `${appointmentRef} booked for ${patientName}`,
    });

    res.status(201).json({
      message: 'Appointment request submitted successfully and is pending approval.',
      appointment: populated,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/appointments
const getAppointments = async (req, res, next) => {
  try {
    const { status, date, search, doctorId } = req.query;
    const filter = {};

    if (req.user.role === 'Doctor') {
      const doctor = await Doctor.findOne({ $or: [{ user: req.user._id }, { email: req.user.email }] });
      if (!doctor) return res.json([]);
      filter.doctor = doctor._id;
    } else if (req.user.role === 'Patient') {
      filter.$or = [{ user: req.user._id }, { email: req.user.email }];
    } else if (doctorId) {
      filter.doctor = doctorId;
    }

    if (status && status !== 'All') filter.status = status;

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      filter.appointmentDate = { $gte: start, $lte: end };
    }

    if (search) {
      const searchCond = [
        { appointmentRef: { $regex: search, $options: 'i' } },
        { patientName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchCond }];
        delete filter.$or;
      } else {
        filter.$or = searchCond;
      }
    }

    const appointments = await Appointment.find(filter)
      .populate('doctor', 'fullName specialization consultationFee email')
      .populate('department', 'name code')
      .populate('patient', 'patientId fullName phone')
      .populate('payment', 'amount paymentMethod transactionId status adminRemarks createdAt verifiedAt')
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (error) {
    next(error);
  }
};

// GET /api/appointments/track?ref=APT-...&email=... (Public appointment status check)
const trackAppointment = async (req, res, next) => {
  try {
    const { ref, email } = req.query;
    if (!ref || !email) {
      return res.status(400).json({ message: 'Appointment reference and email are required' });
    }
    const appointment = await Appointment.findOne({
      appointmentRef: ref.trim().toUpperCase(),
      email: email.toLowerCase().trim(),
    })
      .populate('doctor', 'fullName specialization')
      .populate('department', 'name')
      .populate('payment', 'amount paymentMethod transactionId status adminRemarks createdAt verifiedAt');

    if (!appointment) {
      return res.status(404).json({ message: 'No matching appointment found' });
    }
    res.json(appointment);
  } catch (error) {
    next(error);
  }
};

// PUT /api/appointments/:id/status (Admin, Receptionist, Doctor, Patient cancel)
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, confirmedDate, confirmedTime, remarks, consultationNotes, prescription, isRescheduled } =
      req.body;

    const appointment = await Appointment.findById(req.params.id)
      .populate('doctor', 'fullName user email')
      .populate('department', 'name');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Role permission checks
    if (req.user.role === 'Patient') {
      const isOwner =
        String(appointment.user) === String(req.user._id) || appointment.email === req.user.email;
      if (!isOwner) return res.status(403).json({ message: 'Access denied' });
      if (status !== 'Cancelled' || appointment.status !== 'Pending') {
        return res.status(400).json({ message: 'Patients can only cancel their own Pending appointments' });
      }
    }

    if (req.user.role === 'Doctor') {
      const doctor = await Doctor.findOne({ $or: [{ user: req.user._id }, { email: req.user.email }] });
      if (!doctor || String(appointment.doctor?._id) !== String(doctor._id)) {
        return res.status(403).json({ message: 'You can only update appointments assigned to you' });
      }
    }

    if (status === 'Confirmed' && appointment.paymentRequired) {
      const payment = appointment.payment
        ? await AppointmentPayment.findById(appointment.payment)
        : null;
      if (!payment || payment.status !== 'Verified') {
        return res.status(400).json({
          message: 'This appointment cannot be approved until its payment has been verified.',
        });
      }
    }

    if (status) appointment.status = status;
    if (confirmedDate) appointment.confirmedDate = new Date(confirmedDate);
    else if (status === 'Confirmed' && !appointment.confirmedDate) {
      appointment.confirmedDate = appointment.appointmentDate;
    }

    if (confirmedTime) appointment.confirmedTime = confirmedTime;
    else if (status === 'Confirmed' && !appointment.confirmedTime) {
      appointment.confirmedTime = appointment.preferredTime;
    }

    if (remarks !== undefined) appointment.remarks = remarks;
    if (consultationNotes !== undefined) appointment.consultationNotes = consultationNotes;
    if (prescription !== undefined) appointment.prescription = prescription;
    appointment.reviewedBy = req.user._id;

    // Auto-create Patient record on confirmation if not already linked
    if (appointment.status === 'Confirmed' && !appointment.patient) {
      let existingPatient = await Patient.findOne({ email: appointment.email });
      if (!existingPatient) {
        const patientId = await generateCode(Patient, 'patientId', 'PAT', true);
        existingPatient = await Patient.create({
          patientId,
          user: appointment.user || null,
          fullName: appointment.patientName,
          email: appointment.email,
          phone: appointment.phone,
          age: appointment.age,
          gender: appointment.gender,
          registeredBy: req.user._id,
        });
      }
      appointment.patient = existingPatient._id;
    }

    await appointment.save();



    // Send email notification on Confirmed, Rejected, or Cancelled
    const shouldSendEmail = [
      'Confirmed',
      'Rejected',
      'Cancelled',
    ].includes(appointment.status);

    // Check SMTP configuration
    const emailConfigured = Boolean(
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
    );

    // Email should only be queued when SMTP is configured
    const shouldQueueEmail = shouldSendEmail && emailConfigured;

    // Prepare email data
    const emailPayload = {
      to: appointment.email,
      patientName: appointment.patientName,
      appointmentRef: appointment.appointmentRef,
      doctorName: appointment.doctor?.fullName || 'Assigned Doctor',
      departmentName: appointment.department?.name || 'Hospital Department',
      status: appointment.status,
      confirmedDate: appointment.confirmedDate || appointment.appointmentDate,
      confirmedTime: appointment.confirmedTime || appointment.preferredTime,
      remarks: appointment.remarks,
      isRescheduled: Boolean(isRescheduled),
    };

    // Create in-app notification for patient
    await createNotification({
      recipientUser: appointment.user || null,
      recipientEmail: appointment.email,
      targetRole: 'Patient',
      title: isRescheduled
        ? `Appointment Rescheduled (${appointment.appointmentRef})`
        : `Appointment ${appointment.status} (${appointment.appointmentRef})`,
      message: `Your appointment with ${appointment.doctor?.fullName || 'Doctor'} is now ${appointment.status}.${
        appointment.remarks ? ` Remarks: ${appointment.remarks}` : ''
      }`,
      type: 'Appointment',
    });

    await logActivity({
      user: req.user,
      action: `Appointment ${isRescheduled ? 'Rescheduled' : appointment.status}`,
      module: 'Appointments',
      details: `${appointment.appointmentRef} updated to ${appointment.status}`,
    });

    const updated = await Appointment.findById(appointment._id)
      .populate('doctor', 'fullName specialization consultationFee')
      .populate('department', 'name code')
      .populate('patient', 'patientId fullName')
      .populate('payment', 'amount paymentMethod transactionId status adminRemarks createdAt verifiedAt');

    // Send API response without waiting for Gmail
    res.json({
      message: `Appointment ${isRescheduled ? 'rescheduled' : appointment.status.toLowerCase()} successfully`,
      appointment: updated,
      emailResult: {
        sent: false,
        configured: emailConfigured,
        queued: shouldQueueEmail,
      },
    });

    // Send email independently in the background
    if (shouldQueueEmail) {
      setImmediate(() => {
        sendAppointmentStatusEmail(emailPayload)
          .catch((error) => {
            console.error(
              '[Appointment Email Background Error]:',
              error.message
            );
          });
      });
    }

  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAppointment,
  getAppointments,
  trackAppointment,
  updateAppointmentStatus,
};
