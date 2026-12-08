const express = require('express');
const router = express.Router();
const {
  getLabTests,
  createLabTest,
  deleteLabTest,
  getLabRequests,
  createLabRequest,
  updateLabRequest,
} = require('../controllers/labController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/tests', getLabTests);
router.post('/tests', authorizeRoles('Admin', 'Receptionist', 'Inventory Staff'), createLabTest);
router.delete('/tests/:id', authorizeRoles('Admin'), deleteLabTest);

router.get('/requests', getLabRequests);
router.post('/requests', authorizeRoles('Admin', 'Doctor', 'Receptionist'), createLabRequest);
router.put('/requests/:id', authorizeRoles('Admin', 'Doctor', 'Receptionist'), updateLabRequest);

module.exports = router;
