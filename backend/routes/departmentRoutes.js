const express = require('express');
const router = express.Router();
const {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} = require('../controllers/departmentController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/', getDepartments);
router.post('/', protect, authorizeRoles('Admin'), createDepartment);
router.put('/:id', protect, authorizeRoles('Admin'), updateDepartment);
router.delete('/:id', protect, authorizeRoles('Admin'), deleteDepartment);

module.exports = router;
