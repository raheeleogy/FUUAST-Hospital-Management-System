const mongoose = require('mongoose');

const appointmentPaymentSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
      unique: true,
    },
    appointmentRef: { type: String, required: true, trim: true },
    patientName: { type: String, required: true, trim: true },
    patientEmail: { type: String, required: true, lowercase: true, trim: true },
    amount: { type: Number, required: true, min: 1 },
    paymentMethod: {
      type: String,
      enum: ['Easypaisa', 'JazzCash', 'Bank Transfer'],
      required: true,
    },
    transactionId: { type: String, required: true, unique: true, trim: true },
    receiptName: { type: String, required: true, trim: true },
    receiptMimeType: {
      type: String,
      enum: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
      required: true,
    },
    // Kept in MongoDB so the feature works on Render without relying on its
    // temporary local filesystem. Upload size is limited by the API to 2 MB.
    receiptData: { type: String, required: true, select: false },
    status: {
      type: String,
      enum: ['Pending Verification', 'Verified', 'Rejected'],
      default: 'Pending Verification',
    },
    adminRemarks: { type: String, trim: true, default: '' },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AppointmentPayment', appointmentPaymentSchema);
