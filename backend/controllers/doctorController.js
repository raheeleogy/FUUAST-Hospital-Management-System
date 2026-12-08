const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { generateCode } = require('../utils/generateId');
const { logActivity } = require('../services/notificationService');

// GET /api/doctors (Public & Dashboard)
const getDoctors = async (req, res, next) => {
  try {
    const { department, search, all } = req.query;
    const filter = all === 'true' ? {} : { isActive: true };

    if (department && department !== 'All') {
      filter.department = department;
    }

    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } },
        { doctorId: { $regex: search, $options: 'i' } },
      ];
    }

    const doctors = await Doctor.find(filter)
      .populate('department', 'name code')
      .sort({ fullName: 1 });
    res.json(doctors);
  } catch (error) {
    next(error);
  }
};

// GET /api/doctors/:id
const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('department', 'name code');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (error) {
    next(error);
  }
};

// POST /api/doctors (Admin)
const createDoctor = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      phone,
      specialization,
      department,
      qualification,
      experience,
      consultationFee,
      profilePicture,
      availability,
      bio,
      createLoginAccount,
      password,
    } = req.body;

    if (!fullName || !email || !phone || !specialization || !department || !qualification) {
      return res.status(400).json({ message: 'Please provide all required doctor details' });
    }

    let linkedUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (createLoginAccount && !linkedUser) {
      linkedUser = await User.create({
        name: fullName.trim(),
        email: email.toLowerCase().trim(),
        password: password || 'Doctor@123',
        phone,
        role: 'Doctor',
      });
    }

    const doctorId = await generateCode(Doctor, 'doctorId', 'DOC', false);

    const doctor = await Doctor.create({
      doctorId,
      user: linkedUser ? linkedUser._id : null,
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phone,
      specialization,
      department,
      qualification,
      experience: Number(experience) || 0,
      consultationFee: Number(consultationFee) || 1500,
      profilePicture: profilePicture || '',
      availability: availability || undefined,
      bio: bio || '',
    });

    const populated = await Doctor.findById(doctor._id).populate('department', 'name code');

    await logActivity({
      user: req.user,
      action: 'Doctor Added',
      module: 'Doctors',
      details: `Added ${doctor.fullName} (${doctor.doctorId})`,
    });

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// PUT /api/doctors/:id (Admin or self Doctor)
const updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    if (
      req.user.role === 'Doctor' &&
      String(doctor.user) !== String(req.user._id) &&
      doctor.email !== req.user.email
    ) {
      return res.status(403).json({ message: 'You can only update your own doctor profile' });
    }

    const updated = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('department', 'name code');

    await logActivity({
      user: req.user,
      action: 'Doctor Updated',
      module: 'Doctors',
      details: `Updated doctor ${updated.fullName}`,
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/doctors/:id (Admin - soft deactivate or permanent delete)
const deleteDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    if (req.query.permanent === 'true') {
      await Doctor.findByIdAndDelete(req.params.id);
      await logActivity({
        user: req.user,
        action: 'Doctor Deleted',
        module: 'Doctors',
        details: `Deleted doctor ${doctor.fullName}`,
      });
      return res.json({ message: 'Doctor deleted permanently' });
    }

    doctor.isActive = !doctor.isActive;
    await doctor.save();

    await logActivity({
      user: req.user,
      action: doctor.isActive ? 'Doctor Activated' : 'Doctor Deactivated',
      module: 'Doctors',
      details: `${doctor.fullName} status changed`,
    });

    res.json({
      message: doctor.isActive ? 'Doctor activated' : 'Doctor deactivated',
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDoctors, getDoctorById, createDoctor, updateDoctor, deleteDoctor };
