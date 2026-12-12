const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getAppointments,
  trackAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const { protect, optionalAuth, authorizeRoles } = require('../middleware/authMiddleware');
const {
  getPaymentInstructions,
  updateAppointmentPaymentStatus,
  getAppointmentPaymentReceipt,
} = require('../controllers/appointmentPaymentController');

router.get('/payment-instructions', getPaymentInstructions);
router.get('/track', trackAppointment);
router.get('/:id/payment-receipt', protect, authorizeRoles('Admin', 'Receptionist'), getAppointmentPaymentReceipt);
router.put('/:id/payment-status', protect, authorizeRoles('Admin', 'Receptionist'), updateAppointmentPaymentStatus);
router.post('/', optionalAuth, createAppointment);
router.get('/', protect, getAppointments);
router.put(
  '/:id/status',
  protect,
  authorizeRoles('Admin', 'Receptionist', 'Doctor', 'Patient'),
  updateAppointmentStatus
);

module.exports = router;
