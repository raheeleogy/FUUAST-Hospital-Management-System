const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { generateCode } = require('../utils/generateId');
const { logActivity } = require('../services/notificationService');

// GET /api/patients
const getPatients = async (req, res, next) => {
  try {
    const { search, showInactive } = req.query;
    const filter = showInactive === 'true' ? {} : { isActive: true };

    // Doctors only see patients assigned to their appointments
    if (req.user.role === 'Doctor') {
      const doctor = await Doctor.findOne({ $or: [{ user: req.user._id }, { email: req.user.email }] });
      if (!doctor) return res.json([]);
      const appointments = await Appointment.find({ doctor: doctor._id }).select('patient email').lean();
      const patientIds = appointments.map((a) => a.patient).filter(Boolean);
      const patientEmails = appointments.map((a) => a.email).filter(Boolean);
      filter.$or = [{ _id: { $in: patientIds } }, { email: { $in: patientEmails } }];
    }

    if (search) {
      const searchQuery = {
        $or: [
          { fullName: { $regex: search, $options: 'i' } },
          { patientId: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
        ],
      };
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, searchQuery];
        delete filter.$or;
      } else {
        Object.assign(filter, searchQuery);
      }
    }

    const patients = await Patient.find(filter).sort({ createdAt: -1 });
    res.json(patients);
  } catch (error) {
    next(error);
  }
};

// GET /api/patients/:id
const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    if (
      req.user.role === 'Patient' &&
      String(patient.user) !== String(req.user._id) &&
      patient.email !== req.user.email
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const appointments = await Appointment.find({
      $or: [{ patient: patient._id }, { email: patient.email }],
    })
      .populate('doctor', 'fullName specialization')
      .populate('department', 'name')
      .sort({ createdAt: -1 });

    res.json({ patient, appointments });
  } catch (error) {
    next(error);
  }
};

// POST /api/patients (Admin, Receptionist)
const createPatient = async (req, res, next) => {
  try {
    const { fullName, email, phone, age, dateOfBirth, gender, bloodGroup, address, emergencyContact, medicalHistory } =
      req.body;

    if (!fullName || !email || !phone || !gender) {
      return res.status(400).json({ message: 'Full name, email, phone, and gender are required' });
    }

    const patientId = await generateCode(Patient, 'patientId', 'PAT', true);

    const patient = await Patient.create({
      patientId,
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phone,
      age: age ? Number(age) : undefined,
      dateOfBirth: dateOfBirth || undefined,
      gender,
      bloodGroup: bloodGroup || 'Unknown',
      address: address || '',
      emergencyContact: emergencyContact || '',
      medicalHistory: medicalHistory || '',
      registeredBy: req.user._id,
    });

    await logActivity({
      user: req.user,
      action: 'Patient Registered',
      module: 'Patients',
      details: `Registered ${patient.fullName} (${patient.patientId})`,
    });

    res.status(201).json(patient);
  } catch (error) {
    next(error);
  }
};

// PUT /api/patients/:id
const updatePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    if (
      req.user.role === 'Patient' &&
      String(patient.user) !== String(req.user._id) &&
      patient.email !== req.user.email
    ) {
      return res.status(403).json({ message: 'You can only update your own record' });
    }

    const updated = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    await logActivity({
      user: req.user,
      action: 'Patient Updated',
      module: 'Patients',
      details: `Updated patient ${updated.fullName} (${updated.patientId})`,
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/patients/:id (Deactivate or reactivate)
const togglePatientStatus = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    patient.isActive = !patient.isActive;
    await patient.save();

    await logActivity({
      user: req.user,
      action: patient.isActive ? 'Patient Activated' : 'Patient Deactivated',
      module: 'Patients',
      details: `${patient.fullName} (${patient.patientId})`,
    });

    res.json({
      message: patient.isActive ? 'Patient record activated' : 'Patient record deactivated',
      patient,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPatients, getPatientById, createPatient, updatePatient, togglePatientStatus };
