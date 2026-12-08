const LaboratoryTest = require('../models/LaboratoryTest');
const LabRequest = require('../models/LabRequest');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const { generateCode } = require('../utils/generateId');
const { createNotification, logActivity } = require('../services/notificationService');

// GET /api/lab/tests
const getLabTests = async (req, res, next) => {
  try {
    const tests = await LaboratoryTest.find({ isActive: true }).sort({ testName: 1 });
    res.json(tests);
  } catch (error) {
    next(error);
  }
};

// POST /api/lab/tests
const createLabTest = async (req, res, next) => {
  try {
    const { testName, category, sampleType, normalRange, price, description } = req.body;
    if (!testName) return res.status(400).json({ message: 'Test name is required' });

    const testCode = await generateCode(LaboratoryTest, 'testCode', 'TEST', false);
    const test = await LaboratoryTest.create({
      testCode,
      testName: testName.trim(),
      category: category || 'Other',
      sampleType: sampleType || 'Blood',
      normalRange: normalRange || '',
      price: Number(price) || 500,
      description: description || '',
    });

    res.status(201).json(test);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/lab/tests/:id
const deleteLabTest = async (req, res, next) => {
  try {
    await LaboratoryTest.findByIdAndDelete(req.params.id);
    res.json({ message: 'Laboratory test removed' });
  } catch (error) {
    next(error);
  }
};

// GET /api/lab/requests
const getLabRequests = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (req.user.role === 'Patient') {
      const patient = await Patient.findOne({ $or: [{ user: req.user._id }, { email: req.user.email }] });
      if (!patient) return res.json([]);
      filter.patient = patient._id;
    } else if (req.user.role === 'Doctor') {
      const doctor = await Doctor.findOne({ $or: [{ user: req.user._id }, { email: req.user.email }] });
      if (doctor) filter.doctor = doctor._id;
    }

    if (status && status !== 'All') filter.status = status;
    if (search) {
      filter.$or = [
        { requestId: { $regex: search, $options: 'i' } },
        { patientName: { $regex: search, $options: 'i' } },
        { testName: { $regex: search, $options: 'i' } },
      ];
    }

    const requests = await LabRequest.find(filter)
      .populate('patient', 'patientId fullName phone age gender')
      .populate('doctor', 'fullName specialization')
      .populate('test', 'testCode testName category normalRange price sampleType')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    next(error);
  }
};

// POST /api/lab/requests
const createLabRequest = async (req, res, next) => {
  try {
    const { patient, doctor, test, testDate, technicianNotes } = req.body;
    if (!patient || !test) {
      return res.status(400).json({ message: 'Patient and laboratory test are required' });
    }

    const patientRecord = await Patient.findById(patient);
    const testRecord = await LaboratoryTest.findById(test);
    if (!patientRecord || !testRecord) {
      return res.status(404).json({ message: 'Patient or laboratory test not found' });
    }

    const requestId = await generateCode(LabRequest, 'requestId', 'LAB', true);
    const labRequest = await LabRequest.create({
      requestId,
      patient: patientRecord._id,
      patientName: patientRecord.fullName,
      doctor: doctor || null,
      test: testRecord._id,
      testName: testRecord.testName,
      testDate: testDate || new Date(),
      technicianNotes: technicianNotes || '',
      requestedBy: req.user._id,
    });

    const populated = await LabRequest.findById(labRequest._id)
      .populate('patient', 'patientId fullName')
      .populate('doctor', 'fullName')
      .populate('test', 'testCode testName price normalRange');

    await logActivity({
      user: req.user,
      action: 'Lab Test Requested',
      module: 'Laboratory',
      details: `${requestId}: ${testRecord.testName} for ${patientRecord.fullName}`,
    });

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// PUT /api/lab/requests/:id
const updateLabRequest = async (req, res, next) => {
  try {
    const { status, resultSummary, resultDetails, technicianNotes } = req.body;
    const labRequest = await LabRequest.findById(req.params.id).populate('patient', 'user email');
    if (!labRequest) return res.status(404).json({ message: 'Lab request not found' });

    if (status) labRequest.status = status;
    if (resultSummary !== undefined) labRequest.resultSummary = resultSummary;
    if (resultDetails !== undefined) labRequest.resultDetails = resultDetails;
    if (technicianNotes !== undefined) labRequest.technicianNotes = technicianNotes;
    if (status === 'Completed' && !labRequest.completedAt) {
      labRequest.completedAt = new Date();
    }

    await labRequest.save();

    if (status === 'Completed') {
      await createNotification({
        recipientUser: labRequest.patient?.user || null,
        recipientEmail: labRequest.patient?.email || '',
        targetRole: 'Patient',
        title: `Lab Result Ready (${labRequest.requestId})`,
        message: `Your laboratory result for ${labRequest.testName} is now completed.`,
        type: 'Lab',
      });
    }

    res.json(labRequest);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLabTests,
  createLabTest,
  deleteLabTest,
  getLabRequests,
  createLabRequest,
  updateLabRequest,
};
