const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const { generateCode } = require('../utils/generateId');
const { logActivity } = require('../services/notificationService');

const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'fuuast_medical_inventry_dev_jwt_secret_2026',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/register (Public patient registration)
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, gender, age, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone || '',
      role: 'Patient',
    });

    // Automatically create or link a Patient record
    let patient = await Patient.findOne({ email: user.email });
    if (!patient) {
      const patientId = await generateCode(Patient, 'patientId', 'PAT', true);
      patient = await Patient.create({
        patientId,
        user: user._id,
        fullName: user.name,
        email: user.email,
        phone: phone || 'Not provided',
        gender: gender || 'Male',
        age: age ? Number(age) : undefined,
        address: address || '',
        registeredBy: user._id,
      });
    } else if (!patient.user) {
      patient.user = user._id;
      await patient.save();
    }

    await logActivity({
      user,
      action: 'Patient Registered',
      module: 'Auth',
      details: `${user.name} (${user.email}) registered`,
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        patientProfile: patient,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter both email and password' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account is deactivated. Contact administrator.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    user.lastLogin = new Date();
    await user.save();

    let doctorProfile = null;
    let patientProfile = null;

    if (user.role === 'Doctor') {
      doctorProfile = await Doctor.findOne({ $or: [{ user: user._id }, { email: user.email }] })
        .populate('department', 'name code')
        .lean();
    } else if (user.role === 'Patient') {
      patientProfile = await Patient.findOne({ $or: [{ user: user._id }, { email: user.email }] }).lean();
    }

    await logActivity({
      user,
      action: 'User Login',
      module: 'Auth',
      details: `${user.role} logged in`,
    });

    const token = generateToken(user._id, user.role);

    res.json({
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        doctorProfile,
        patientProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const user = req.user;
    let doctorProfile = null;
    let patientProfile = null;

    if (user.role === 'Doctor') {
      doctorProfile = await Doctor.findOne({ $or: [{ user: user._id }, { email: user.email }] })
        .populate('department', 'name code')
        .lean();
    } else if (user.role === 'Patient') {
      patientProfile = await Patient.findOne({ $or: [{ user: user._id }, { email: user.email }] }).lean();
    }

    res.json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        doctorProfile,
        patientProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/auth/profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, password, address, age, gender, bloodGroup, emergencyContact, bio, availability } =
      req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone;
    if (password && password.trim().length >= 6) {
      user.password = password.trim();
    }

    await user.save();

    // Keep linked Patient or Doctor profile synced
    if (user.role === 'Patient') {
      const patient = await Patient.findOne({ $or: [{ user: user._id }, { email: user.email }] });
      if (patient) {
        if (name) patient.fullName = name.trim();
        if (phone) patient.phone = phone;
        if (address !== undefined) patient.address = address;
        if (age !== undefined) patient.age = Number(age);
        if (gender) patient.gender = gender;
        if (bloodGroup) patient.bloodGroup = bloodGroup;
        if (emergencyContact !== undefined) patient.emergencyContact = emergencyContact;
        await patient.save();
      }
    } else if (user.role === 'Doctor') {
      const doctor = await Doctor.findOne({ $or: [{ user: user._id }, { email: user.email }] });
      if (doctor) {
        if (name) doctor.fullName = name.trim();
        if (phone) doctor.phone = phone;
        if (bio !== undefined) doctor.bio = bio;
        if (availability) doctor.availability = { ...doctor.availability.toObject(), ...availability };
        await doctor.save();
      }
    }

    res.json({
      message: 'Profile updated successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout
const logout = async (req, res) => {
  res.json({ message: 'Logged out successfully' });
};

module.exports = { register, login, getMe, updateProfile, logout };
