const express = require('express');
const router = express.Router();
const {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} = require('../controllers/doctorController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.post('/', protect, authorizeRoles('Admin'), createDoctor);
router.put('/:id', protect, authorizeRoles('Admin', 'Doctor'), updateDoctor);
router.delete('/:id', protect, authorizeRoles('Admin'), deleteDoctor);

module.exports = router;
