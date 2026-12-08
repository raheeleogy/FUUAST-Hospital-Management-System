const express = require('express');
const router = express.Router();
const {
  getInventory,
  getInventorySummary,
  createInventoryItem,
  updateInventoryItem,
  adjustStock,
  deleteInventoryItem,
  getStockTransactions,
  getSuppliers,
  createSupplier,
  deleteSupplier,
} = require('../controllers/inventoryController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/summary', authorizeRoles('Admin', 'Inventory Staff'), getInventorySummary);
router.get('/transactions', authorizeRoles('Admin', 'Inventory Staff'), getStockTransactions);
router.get('/suppliers', authorizeRoles('Admin', 'Inventory Staff'), getSuppliers);
router.post('/suppliers', authorizeRoles('Admin', 'Inventory Staff'), createSupplier);
router.delete('/suppliers/:id', authorizeRoles('Admin', 'Inventory Staff'), deleteSupplier);

router.get('/', authorizeRoles('Admin', 'Inventory Staff', 'Doctor', 'Receptionist'), getInventory);
router.post('/', authorizeRoles('Admin', 'Inventory Staff'), createInventoryItem);
router.put('/:id', authorizeRoles('Admin', 'Inventory Staff'), updateInventoryItem);
router.post('/:id/stock', authorizeRoles('Admin', 'Inventory Staff'), adjustStock);
router.delete('/:id', authorizeRoles('Admin', 'Inventory Staff'), deleteInventoryItem);

module.exports = router;
