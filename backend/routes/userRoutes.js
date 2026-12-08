const express = require('express');
const router = express.Router();
const { getAllUsers, createUser, updateUser, deleteUser } = require('../controllers/userController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect, authorizeRoles('Admin'));
router.route('/').get(getAllUsers).post(createUser);
router.route('/:id').put(updateUser).delete(deleteUser);

module.exports = router;
