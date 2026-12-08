const express = require('express');
const router = express.Router();
const {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  togglePatientStatus,
} = require('../controllers/patientController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', authorizeRoles('Admin', 'Receptionist', 'Doctor'), getPatients);
router.post('/', authorizeRoles('Admin', 'Receptionist'), createPatient);
router.get('/:id', authorizeRoles('Admin', 'Receptionist', 'Doctor', 'Patient'), getPatientById);
router.put('/:id', authorizeRoles('Admin', 'Receptionist', 'Patient'), updatePatient);
router.delete('/:id', authorizeRoles('Admin', 'Receptionist'), togglePatientStatus);

module.exports = router;
