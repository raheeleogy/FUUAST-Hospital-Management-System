const mongoose = require('mongoose');

const laboratoryTestSchema = new mongoose.Schema(
  {
    testCode: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },
    testName: {
      type: String,
      required: [true, 'Test name is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['Hematology', 'Biochemistry', 'Microbiology', 'Radiology', 'Pathology', 'Urinalysis', 'Other'],
      default: 'Other',
    },
    sampleType: {
      type: String,
      trim: true,
      default: 'Blood',
    },
    normalRange: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      default: 500,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LaboratoryTest', laboratoryTestSchema);
