const mongoose = require('mongoose');

const labRequestSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    patientName: {
      type: String,
      required: true,
      trim: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      default: null,
    },
    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LaboratoryTest',
      required: true,
    },
    testName: {
      type: String,
      required: true,
      trim: true,
    },
    testDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Requested', 'Sample Collected', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Requested',
    },
    resultSummary: {
      type: String,
      trim: true,
      default: '',
    },
    resultDetails: {
      type: String,
      trim: true,
      default: '',
    },
    technicianNotes: {
      type: String,
      trim: true,
      default: '',
    },
    completedAt: {
      type: Date,
      default: null,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LabRequest', labRequestSchema);
