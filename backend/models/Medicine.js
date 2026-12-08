const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema(
  {
    medicineCode: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },
    inventoryItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Inventory',
      required: [true, 'Linked inventory item is required'],
    },
    genericName: {
      type: String,
      required: [true, 'Generic name is required'],
      trim: true,
    },
    brandName: {
      type: String,
      required: [true, 'Brand name is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'Antibiotic',
        'Analgesic',
        'Antipyretic',
        'Antihistamine',
        'Cardiovascular',
        'Gastrointestinal',
        'Vitamin & Supplement',
        'Respiratory',
        'Antiseptic',
        'Other',
      ],
      default: 'Other',
    },
    dosageForm: {
      type: String,
      enum: ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Drops', 'Inhaler', 'Other'],
      default: 'Tablet',
    },
    strength: {
      type: String,
      trim: true,
      default: '',
    },
    prescriptionRequired: {
      type: Boolean,
      default: true,
    },
    instructions: {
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

module.exports = mongoose.model('Medicine', medicineSchema);
