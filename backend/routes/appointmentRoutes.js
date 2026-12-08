const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getAppointments,
  trackAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const { protect, optionalAuth, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/track', trackAppointment);
router.post('/', optionalAuth, createAppointment);
router.get('/', protect, getAppointments);
router.put(
  '/:id/status',
  protect,
  authorizeRoles('Admin', 'Receptionist', 'Doctor', 'Patient'),
  updateAppointmentStatus
);

module.exports = router;
