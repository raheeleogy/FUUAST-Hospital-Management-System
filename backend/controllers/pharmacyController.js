const Medicine = require('../models/Medicine');
const Inventory = require('../models/Inventory');
const StockTransaction = require('../models/StockTransaction');
const { generateCode } = require('../utils/generateId');
const { createNotification, logActivity } = require('../services/notificationService');

// GET /api/pharmacy/medicines
const getMedicines = async (req, res, next) => {
  try {
    const { search, category } = req.query;
    const filter = { isActive: true };
    if (category && category !== 'All') filter.category = category;
    if (search) {
      filter.$or = [
        { brandName: { $regex: search, $options: 'i' } },
        { genericName: { $regex: search, $options: 'i' } },
        { medicineCode: { $regex: search, $options: 'i' } },
      ];
    }

    const medicines = await Medicine.find(filter)
      .populate('inventoryItem', 'itemId itemName quantity unit reorderLevel expiryDate sellingPrice batchNumber')
      .sort({ brandName: 1 });

    res.json(medicines);
  } catch (error) {
    next(error);
  }
};

// POST /api/pharmacy/medicines
const createMedicine = async (req, res, next) => {
  try {
    const {
      inventoryItem,
      genericName,
      brandName,
      category,
      dosageForm,
      strength,
      prescriptionRequired,
      instructions,
      // Optional inline inventory creation fields if user didn't pick an existing inventory item
      quantity,
      unit,
      purchasePrice,
      sellingPrice,
      expiryDate,
      batchNumber,
      manufacturer,
    } = req.body;

    if (!genericName || !brandName) {
      return res.status(400).json({ message: 'Generic name and brand name are required' });
    }

    let linkedInventoryId = inventoryItem;
    if (!linkedInventoryId) {
      const invId = await generateCode(Inventory, 'itemId', 'INV', false);
      const newInv = await Inventory.create({
        itemId: invId,
        itemName: `${brandName} (${genericName})`,
        category: 'Medicine',
        manufacturer: manufacturer || '',
        quantity: Number(quantity) || 0,
        unit: unit || 'Tablets',
        purchasePrice: Number(purchasePrice) || 0,
        sellingPrice: Number(sellingPrice) || 0,
        expiryDate: expiryDate || null,
        batchNumber: batchNumber || '',
      });
      linkedInventoryId = newInv._id;
    }

    const medicineCode = await generateCode(Medicine, 'medicineCode', 'MED', false);
    const medicine = await Medicine.create({
      medicineCode,
      inventoryItem: linkedInventoryId,
      genericName: genericName.trim(),
      brandName: brandName.trim(),
      category: category || 'Other',
      dosageForm: dosageForm || 'Tablet',
      strength: strength || '',
      prescriptionRequired: prescriptionRequired !== false,
      instructions: instructions || '',
    });

    const populated = await Medicine.findById(medicine._id).populate(
      'inventoryItem',
      'itemId itemName quantity unit reorderLevel expiryDate sellingPrice'
    );

    await logActivity({
      user: req.user,
      action: 'Medicine Registered',
      module: 'Pharmacy',
      details: `Added ${medicine.brandName} (${medicine.medicineCode})`,
    });

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// POST /api/pharmacy/dispense
const dispenseMedicine = async (req, res, next) => {
  try {
    const { medicineId, quantity, patientName, referenceNo, notes } = req.body;
    const qty = Number(quantity);

    if (!medicineId || !qty || qty <= 0) {
      return res.status(400).json({ message: 'Medicine and positive quantity are required' });
    }

    const medicine = await Medicine.findById(medicineId);
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });

    const invItem = await Inventory.findById(medicine.inventoryItem);
    if (!invItem) return res.status(404).json({ message: 'Linked inventory item not found' });

    if (invItem.quantity < qty) {
      return res.status(400).json({
        message: `Insufficient stock for ${medicine.brandName}. Available: ${invItem.quantity} ${invItem.unit}`,
      });
    }

    const previousStock = invItem.quantity;
    const newStock = previousStock - qty;
    invItem.quantity = newStock;
    await invItem.save();

    const transaction = await StockTransaction.create({
      inventoryItem: invItem._id,
      itemName: `${medicine.brandName} (${invItem.itemName})`,
      transactionType: 'Dispense',
      quantity: qty,
      previousStock,
      newStock,
      patientName: patientName || 'Walk-in Patient',
      referenceNo: referenceNo || '',
      reason: notes || 'Pharmacy dispensing',
      performedBy: req.user._id,
      performedByName: req.user.name,
    });

    if (newStock <= invItem.reorderLevel) {
      await createNotification({
        targetRole: 'Inventory Staff',
        title: 'Low Medicine Stock',
        message: `${medicine.brandName} stock dropped to ${newStock} ${invItem.unit}.`,
        type: 'Inventory',
      });
    }

    await logActivity({
      user: req.user,
      action: 'Medicine Dispensed',
      module: 'Pharmacy',
      details: `Dispensed ${qty} ${invItem.unit} of ${medicine.brandName} to ${patientName || 'Patient'}`,
    });

    res.json({
      message: 'Medicine dispensed and inventory updated',
      transaction,
      remainingStock: newStock,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/pharmacy/dispense-history
const getDispenseHistory = async (req, res, next) => {
  try {
    const records = await StockTransaction.find({ transactionType: 'Dispense' })
      .populate('inventoryItem', 'itemId unit sellingPrice')
      .sort({ createdAt: -1 })
      .limit(150);
    res.json(records);
  } catch (error) {
    next(error);
  }
};

module.exports = { getMedicines, createMedicine, dispenseMedicine, getDispenseHistory };
