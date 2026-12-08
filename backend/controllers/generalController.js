const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Department = require('../models/Department');
const Inventory = require('../models/Inventory');
const Medicine = require('../models/Medicine');
const Invoice = require('../models/Invoice');
const LabRequest = require('../models/LabRequest');
const Notification = require('../models/Notification');
const ContactMessage = require('../models/ContactMessage');
const HospitalSetting = require('../models/HospitalSetting');
const ActivityLog = require('../models/ActivityLog');
const hospitalConfig = require('../config/hospitalConfig');
const { createNotification, logActivity } = require('../services/notificationService');

// GET /api/dashboard/overview (Role-aware real DB statistics)
const getDashboardOverview = async (req, res, next) => {
  try {
    const role = req.user.role;

    if (role === 'Admin') {
      const [
        totalPatients,
        totalDoctors,
        totalAppointments,
        pendingAppointments,
        confirmedAppointments,
        totalDepartments,
        availableMedicines,
        inventoryItems,
        recentAppointments,
        unreadMessages,
      ] = await Promise.all([
        Patient.countDocuments({ isActive: true }),
        Doctor.countDocuments({ isActive: true }),
        Appointment.countDocuments(),
        Appointment.countDocuments({ status: 'Pending' }),
        Appointment.countDocuments({ status: 'Confirmed' }),
        Department.countDocuments({ isActive: true }),
        Medicine.countDocuments({ isActive: true }),
        Inventory.find({ isActive: true }).lean(),
        Appointment.find()
          .populate('doctor', 'fullName')
          .populate('department', 'name')
          .sort({ createdAt: -1 })
          .limit(6),
        ContactMessage.countDocuments({ status: 'New' }),
      ]);

      const now = new Date();
      const lowStockMedicines = inventoryItems.filter((i) => i.quantity <= i.reorderLevel).length;
      const expiredMedicines = inventoryItems.filter(
        (i) => i.expiryDate && new Date(i.expiryDate) < now
      ).length;

      return res.json({
        stats: {
          totalPatients,
          totalDoctors,
          totalAppointments,
          pendingAppointments,
          confirmedAppointments,
          totalDepartments,
          availableMedicines,
          lowStockMedicines,
          expiredMedicines,
          unreadMessages,
        },
        recentAppointments,
      });
    }

    if (role === 'Doctor') {
      const doctor = await Doctor.findOne({ $or: [{ user: req.user._id }, { email: req.user.email }] })
        .populate('department', 'name')
        .lean();
      if (!doctor) {
        return res.json({ stats: {}, doctorProfile: null, upcomingAppointments: [] });
      }
      const appointments = await Appointment.find({ doctor: doctor._id })
        .populate('department', 'name')
        .sort({ appointmentDate: 1 });
      const uniquePatients = new Set(appointments.map((a) => a.email)).size;

      return res.json({
        doctorProfile: doctor,
        stats: {
          totalAppointments: appointments.length,
          pendingAppointments: appointments.filter((a) => a.status === 'Pending').length,
          confirmedAppointments: appointments.filter((a) => a.status === 'Confirmed').length,
          completedAppointments: appointments.filter((a) => a.status === 'Completed').length,
          assignedPatients: uniquePatients,
        },
        upcomingAppointments: appointments.slice(0, 8),
      });
    }

    if (role === 'Patient') {
      const appointments = await Appointment.find({
        $or: [{ user: req.user._id }, { email: req.user.email }],
      })
        .populate('doctor', 'fullName specialization')
        .populate('department', 'name')
        .sort({ createdAt: -1 });

      const patient = await Patient.findOne({ $or: [{ user: req.user._id }, { email: req.user.email }] });
      const labCount = patient ? await LabRequest.countDocuments({ patient: patient._id }) : 0;
      const invoiceCount = patient ? await Invoice.countDocuments({ patient: patient._id }) : 0;

      return res.json({
        patientProfile: patient,
        stats: {
          totalAppointments: appointments.length,
          pendingAppointments: appointments.filter((a) => a.status === 'Pending').length,
          confirmedAppointments: appointments.filter((a) => a.status === 'Confirmed').length,
          rejectedAppointments: appointments.filter((a) => a.status === 'Rejected').length,
          labReports: labCount,
          invoices: invoiceCount,
        },
        recentAppointments: appointments.slice(0, 6),
      });
    }

    if (role === 'Receptionist') {
      const [totalPatients, totalAppointments, pendingAppointments, confirmedAppointments, unpaidInvoices] =
        await Promise.all([
          Patient.countDocuments({ isActive: true }),
          Appointment.countDocuments(),
          Appointment.countDocuments({ status: 'Pending' }),
          Appointment.countDocuments({ status: 'Confirmed' }),
          Invoice.countDocuments({ paymentStatus: { $ne: 'Paid' } }),
        ]);

      const recentAppointments = await Appointment.find()
        .populate('doctor', 'fullName')
        .populate('department', 'name')
        .sort({ createdAt: -1 })
        .limit(8);

      return res.json({
        stats: {
          totalPatients,
          totalAppointments,
          pendingAppointments,
          confirmedAppointments,
          unpaidInvoices,
        },
        recentAppointments,
      });
    }

    if (role === 'Inventory Staff') {
      const items = await Inventory.find({ isActive: true }).lean();
      const now = new Date();
      const thirtyDays = new Date();
      thirtyDays.setDate(now.getDate() + 30);

      return res.json({
        stats: {
          totalItems: items.length,
          totalAvailableStock: items.reduce((sum, i) => sum + (i.quantity || 0), 0),
          lowStockItems: items.filter((i) => i.quantity <= i.reorderLevel).length,
          expiredMedicines: items.filter((i) => i.expiryDate && new Date(i.expiryDate) < now).length,
          nearExpiryMedicines: items.filter(
            (i) => i.expiryDate && new Date(i.expiryDate) >= now && new Date(i.expiryDate) <= thirtyDays
          ).length,
        },
      });
    }

    res.json({ stats: {} });
  } catch (error) {
    next(error);
  }
};

// GET /api/notifications
const getNotifications = async (req, res, next) => {
  try {
    const filter = {
      $or: [
        { recipientUser: req.user._id },
        { recipientEmail: req.user.email },
        { targetRole: req.user.role },
        { targetRole: 'All' },
      ],
    };
    const notifications = await Notification.find(filter).sort({ createdAt: -1 }).limit(40);
    res.json(notifications);
  } catch (error) {
    next(error);
  }
};

// PUT /api/notifications/:id/read
const markNotificationRead = async (req, res, next) => {
  try {
    const notif = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    res.json(notif);
  } catch (error) {
    next(error);
  }
};

// POST /api/contact (Public contact form submission)
const submitContactMessage = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }
    const contact = await ContactMessage.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone || '',
      subject: subject || 'General Inquiry',
      message: message.trim(),
    });

    await createNotification({
      targetRole: 'Admin',
      title: 'New Contact Inquiry',
      message: `${name} sent a message: "${subject || 'General Inquiry'}"`,
      type: 'System',
    });

    res.status(201).json({ message: 'Thank you! Your message has been sent.', contact });
  } catch (error) {
    next(error);
  }
};

// GET /api/contact (Admin)
const getContactMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    next(error);
  }
};

// PUT /api/contact/:id (Admin)
const updateContactMessage = async (req, res, next) => {
  try {
    const updated = await ContactMessage.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// GET /api/settings (Public hospital info / content)
const getHospitalSettings = async (req, res, next) => {
  try {
    let settings = await HospitalSetting.findOne({ key: 'primary' });
    if (!settings) {
      settings = await HospitalSetting.create({
        key: 'primary',
        hospitalName: hospitalConfig.hospitalName,
        tagline: hospitalConfig.tagline,
        address: hospitalConfig.address,
        location: hospitalConfig.location,
        phone: hospitalConfig.phone,
        whatsappNumber: hospitalConfig.whatsappNumber,
        email: hospitalConfig.email,
        website: hospitalConfig.website,
        workingHours: hospitalConfig.workingHours,
      });
    }
    res.json(settings);
  } catch (error) {
    next(error);
  }
};

// PUT /api/settings (Admin)
const updateHospitalSettings = async (req, res, next) => {
  try {
    const settings = await HospitalSetting.findOneAndUpdate(
      { key: 'primary' },
      { ...req.body, key: 'primary' },
      { new: true, upsert: true }
    );
    await logActivity({
      user: req.user,
      action: 'Hospital Info Updated',
      module: 'Settings',
      details: 'Updated centralized hospital settings',
    });
    res.json(settings);
  } catch (error) {
    next(error);
  }
};

// GET /api/activity-logs (Admin)
const getActivityLogs = async (req, res, next) => {
  try {
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(100);
    res.json(logs);
  } catch (error) {
    next(error);
  }
};

// GET /api/reports (Admin, Inventory Staff)
const getReports = async (req, res, next) => {
  try {
    const [appointments, patients, doctors, inventory, invoices] = await Promise.all([
      Appointment.find().populate('doctor', 'fullName').populate('department', 'name').lean(),
      Patient.find({ isActive: true }).lean(),
      Doctor.find({ isActive: true }).populate('department', 'name').lean(),
      Inventory.find({ isActive: true }).lean(),
      Invoice.find().lean(),
    ]);

    const now = new Date();
    const appointmentSummary = {
      total: appointments.length,
      pending: appointments.filter((a) => a.status === 'Pending').length,
      confirmed: appointments.filter((a) => a.status === 'Confirmed').length,
      rejected: appointments.filter((a) => a.status === 'Rejected').length,
      cancelled: appointments.filter((a) => a.status === 'Cancelled').length,
      completed: appointments.filter((a) => a.status === 'Completed').length,
    };

    const doctorAppointmentCounts = doctors.map((doc) => ({
      doctorId: doc.doctorId,
      fullName: doc.fullName,
      department: doc.department?.name || 'N/A',
      totalAppointments: appointments.filter((a) => String(a.doctor?._id) === String(doc._id)).length,
    }));

    const lowStockMedicines = inventory.filter((i) => i.quantity <= i.reorderLevel);
    const expiredMedicines = inventory.filter((i) => i.expiryDate && new Date(i.expiryDate) < now);

    const billingSummary = {
      totalInvoices: invoices.length,
      totalBilled: invoices.reduce((sum, i) => sum + (i.totalAmount || 0), 0),
      totalCollected: invoices.reduce((sum, i) => sum + (i.paidAmount || 0), 0),
      unpaidCount: invoices.filter((i) => i.paymentStatus === 'Unpaid').length,
      partiallyPaidCount: invoices.filter((i) => i.paymentStatus === 'Partially Paid').length,
      paidCount: invoices.filter((i) => i.paymentStatus === 'Paid').length,
    };

    res.json({
      generatedAt: new Date(),
      appointmentSummary,
      totalPatients: patients.length,
      recentPatients: patients.slice(0, 20),
      doctorAppointmentCounts,
      inventoryTotalItems: inventory.length,
      inventoryTotalUnits: inventory.reduce((s, i) => s + (i.quantity || 0), 0),
      lowStockMedicines,
      expiredMedicines,
      billingSummary,
      recentInvoices: invoices.slice(0, 20),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardOverview,
  getNotifications,
  markNotificationRead,
  submitContactMessage,
  getContactMessages,
  updateContactMessage,
  getHospitalSettings,
  updateHospitalSettings,
  getActivityLogs,
  getReports,
};
