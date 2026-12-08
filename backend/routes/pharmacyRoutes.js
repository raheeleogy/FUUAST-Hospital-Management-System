const express = require('express');
const router = express.Router();
const {
  getMedicines,
  createMedicine,
  dispenseMedicine,
  getDispenseHistory,
} = require('../controllers/pharmacyController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/medicines', authorizeRoles('Admin', 'Inventory Staff', 'Doctor', 'Receptionist'), getMedicines);
router.post('/medicines', authorizeRoles('Admin', 'Inventory Staff'), createMedicine);
router.post('/dispense', authorizeRoles('Admin', 'Inventory Staff'), dispenseMedicine);
router.get('/dispense-history', authorizeRoles('Admin', 'Inventory Staff'), getDispenseHistory);

module.exports = router;
