const express = require('express');
const router = express.Router();
const {
  getInvoices,
  createInvoice,
  recordPayment,
  getPayments,
} = require('../controllers/billingController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/invoices', authorizeRoles('Admin', 'Receptionist', 'Patient'), getInvoices);
router.post('/invoices', authorizeRoles('Admin', 'Receptionist'), createInvoice);
router.post('/invoices/:id/pay', authorizeRoles('Admin', 'Receptionist'), recordPayment);
router.get('/payments', authorizeRoles('Admin', 'Receptionist'), getPayments);

module.exports = router;
