const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipientUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    recipientEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: '',
    },
    targetRole: {
      type: String,
      enum: ['All', 'Admin', 'Doctor', 'Patient', 'Receptionist', 'Inventory Staff'],
      default: 'Admin',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['Appointment', 'Inventory', 'Expiry', 'Billing', 'Lab', 'System'],
      default: 'System',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
