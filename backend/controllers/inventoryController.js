const Inventory = require('../models/Inventory');
const StockTransaction = require('../models/StockTransaction');
const Supplier = require('../models/Supplier');
const { generateCode } = require('../utils/generateId');
const { createNotification, logActivity } = require('../services/notificationService');

// GET /api/inventory
const getInventory = async (req, res, next) => {
  try {
    const { search, category, alertFilter, showInactive } = req.query;
    const filter = showInactive === 'true' ? {} : { isActive: true };

    if (category && category !== 'All') filter.category = category;
    if (search) {
      filter.$or = [
        { itemName: { $regex: search, $options: 'i' } },
        { itemId: { $regex: search, $options: 'i' } },
        { batchNumber: { $regex: search, $options: 'i' } },
        { manufacturer: { $regex: search, $options: 'i' } },
      ];
    }

    let items = await Inventory.find(filter).populate('supplier', 'name phone').sort({ createdAt: -1 });

    const now = new Date();
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(now.getDate() + 30);

    if (alertFilter === 'lowStock') {
      items = items.filter((item) => item.quantity <= item.reorderLevel);
    } else if (alertFilter === 'expired') {
      items = items.filter((item) => item.expiryDate && new Date(item.expiryDate) < now);
    } else if (alertFilter === 'nearExpiry') {
      items = items.filter(
        (item) =>
          item.expiryDate &&
          new Date(item.expiryDate) >= now &&
          new Date(item.expiryDate) <= thirtyDaysLater
      );
    }

    res.json(items);
  } catch (error) {
    next(error);
  }
};

// GET /api/inventory/summary
const getInventorySummary = async (req, res, next) => {
  try {
    const items = await Inventory.find({ isActive: true });
    const now = new Date();
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(now.getDate() + 30);

    const totalItems = items.length;
    const totalAvailableStock = items.reduce((sum, i) => sum + (i.quantity || 0), 0);
    const lowStockItems = items.filter((i) => i.quantity <= i.reorderLevel);
    const expiredItems = items.filter((i) => i.expiryDate && new Date(i.expiryDate) < now);
    const nearExpiryItems = items.filter(
      (i) => i.expiryDate && new Date(i.expiryDate) >= now && new Date(i.expiryDate) <= thirtyDaysLater
    );

    res.json({
      totalItems,
      totalAvailableStock,
      lowStockCount: lowStockItems.length,
      expiredCount: expiredItems.length,
      nearExpiryCount: nearExpiryItems.length,
      lowStockItems,
      expiredItems,
      nearExpiryItems,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/inventory
const createInventoryItem = async (req, res, next) => {
  try {
    const {
      itemName,
      category,
      description,
      manufacturer,
      supplier,
      supplierName,
      quantity,
      unit,
      reorderLevel,
      purchasePrice,
      sellingPrice,
      batchNumber,
      manufacturingDate,
      expiryDate,
    } = req.body;

    if (!itemName || !category) {
      return res.status(400).json({ message: 'Item name and category are required' });
    }

    const itemId = await generateCode(Inventory, 'itemId', 'INV', false);
    const initialQty = Number(quantity) || 0;

    const item = await Inventory.create({
      itemId,
      itemName: itemName.trim(),
      category,
      description: description || '',
      manufacturer: manufacturer || '',
      supplier: supplier || null,
      supplierName: supplierName || '',
      quantity: initialQty,
      unit: unit || 'Units',
      reorderLevel: Number(reorderLevel) || 20,
      purchasePrice: Number(purchasePrice) || 0,
      sellingPrice: Number(sellingPrice) || 0,
      batchNumber: batchNumber || '',
      manufacturingDate: manufacturingDate || null,
      expiryDate: expiryDate || null,
    });

    if (initialQty > 0) {
      await StockTransaction.create({
        inventoryItem: item._id,
        itemName: item.itemName,
        transactionType: 'Purchase',
        quantity: initialQty,
        previousStock: 0,
        newStock: initialQty,
        reason: 'Initial stock entry',
        performedBy: req.user._id,
        performedByName: req.user.name,
      });
    }

    await logActivity({
      user: req.user,
      action: 'Inventory Item Added',
      module: 'Inventory',
      details: `Added ${item.itemName} (${item.itemId}) Qty: ${initialQty}`,
    });

    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
};

// PUT /api/inventory/:id
const updateInventoryItem = async (req, res, next) => {
  try {
    const item = await Inventory.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: 'Inventory item not found' });

    await logActivity({
      user: req.user,
      action: 'Inventory Item Updated',
      module: 'Inventory',
      details: `Updated ${item.itemName} (${item.itemId})`,
    });

    res.json(item);
  } catch (error) {
    next(error);
  }
};

// POST /api/inventory/:id/stock (Purchase, Usage, Dispense, Adjustment)
const adjustStock = async (req, res, next) => {
  try {
    const { transactionType, quantity, reason, referenceNo, patientName } = req.body;
    const qty = Number(quantity);

    if (!transactionType || !qty || qty <= 0) {
      return res.status(400).json({ message: 'Valid transaction type and positive quantity are required' });
    }

    const item = await Inventory.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Inventory item not found' });

    const previousStock = item.quantity;
    let newStock = previousStock;

    if (transactionType === 'Purchase') {
      newStock = previousStock + qty;
    } else if (transactionType === 'Usage' || transactionType === 'Dispense') {
      if (previousStock < qty) {
        return res.status(400).json({
          message: `Insufficient stock. Available: ${previousStock} ${item.unit}`,
        });
      }
      newStock = previousStock - qty;
    } else if (transactionType === 'Adjustment') {
      newStock = qty;
    }

    item.quantity = newStock;
    await item.save();

    const transaction = await StockTransaction.create({
      inventoryItem: item._id,
      itemName: item.itemName,
      transactionType,
      quantity: qty,
      previousStock,
      newStock,
      reason: reason || `${transactionType} recorded`,
      referenceNo: referenceNo || '',
      patientName: patientName || '',
      performedBy: req.user._id,
      performedByName: req.user.name,
    });

    // Generate low stock notification if threshold reached
    if (newStock <= item.reorderLevel) {
      await createNotification({
        targetRole: 'Inventory Staff',
        title: 'Low Stock Alert',
        message: `${item.itemName} (${item.itemId}) is low on stock (${newStock} ${item.unit} left).`,
        type: 'Inventory',
      });
      await createNotification({
        targetRole: 'Admin',
        title: 'Low Stock Alert',
        message: `${item.itemName} (${item.itemId}) is low on stock (${newStock} ${item.unit} left).`,
        type: 'Inventory',
      });
    }

    await logActivity({
      user: req.user,
      action: `Stock ${transactionType}`,
      module: 'Inventory',
      details: `${item.itemName}: ${previousStock} -> ${newStock}`,
    });

    res.json({ message: 'Stock updated successfully', item, transaction });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/inventory/:id
const deleteInventoryItem = async (req, res, next) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Inventory item not found' });

    if (req.query.permanent === 'true') {
      await Inventory.findByIdAndDelete(req.params.id);
      return res.json({ message: 'Inventory item permanently deleted' });
    }

    item.isActive = !item.isActive;
    await item.save();
    res.json({ message: item.isActive ? 'Item activated' : 'Item deactivated', item });
  } catch (error) {
    next(error);
  }
};

// GET /api/inventory/transactions
const getStockTransactions = async (req, res, next) => {
  try {
    const transactions = await StockTransaction.find()
      .populate('inventoryItem', 'itemId itemName unit category')
      .sort({ createdAt: -1 })
      .limit(200);
    res.json(transactions);
  } catch (error) {
    next(error);
  }
};

// Suppliers CRUD
const getSuppliers = async (req, res, next) => {
  try {
    const suppliers = await Supplier.find({ isActive: true }).sort({ name: 1 });
    res.json(suppliers);
  } catch (error) {
    next(error);
  }
};

const createSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.create(req.body);
    res.status(201).json(supplier);
  } catch (error) {
    next(error);
  }
};

const deleteSupplier = async (req, res, next) => {
  try {
    await Supplier.findByIdAndDelete(req.params.id);
    res.json({ message: 'Supplier deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
