const express = require('express');
const router = express.Router();
const {
  getDashboardOverview,
  getNotifications,
  markNotificationRead,
  submitContactMessage,
  getContactMessages,
  updateContactMessage,
  getHospitalSettings,
  updateHospitalSettings,
  getActivityLogs,
  getReports,
} = require('../controllers/generalController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/dashboard/overview', protect, getDashboardOverview);
router.get('/notifications', protect, getNotifications);
router.put('/notifications/:id/read', protect, markNotificationRead);

router.post('/contact', submitContactMessage);
router.get('/contact', protect, authorizeRoles('Admin'), getContactMessages);
router.put('/contact/:id', protect, authorizeRoles('Admin'), updateContactMessage);

router.get('/settings', getHospitalSettings);
router.put('/settings', protect, authorizeRoles('Admin'), updateHospitalSettings);

router.get('/activity-logs', protect, authorizeRoles('Admin'), getActivityLogs);
router.get('/reports', protect, authorizeRoles('Admin', 'Inventory Staff'), getReports);

module.exports = router;
