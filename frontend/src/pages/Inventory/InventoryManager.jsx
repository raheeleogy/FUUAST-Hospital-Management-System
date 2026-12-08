import React, { useEffect, useState } from 'react';
import { Boxes, AlertTriangle, CalendarX2, Plus, ArrowUpDown, Printer } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';

const CATEGORIES = [
  'Medicine',
  'Surgical Supplies',
  'Diagnostic Equipment',
  'Consumables',
  'Emergency Kit',
  'Laboratory Reagents',
  'Other',
];

const InventoryManager = () => {
  const [subTab, setSubTab] = useState('items'); // items | transactions | suppliers
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    totalItems: 0,
    totalAvailableStock: 0,
    lowStockCount: 0,
    expiredCount: 0,
    nearExpiryCount: 0,
  });
  const [transactions, setTransactions] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [alertFilter, setAlertFilter] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Add/Edit Item Modal
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState({
    itemName: '',
    category: 'Medicine',
    description: '',
    manufacturer: '',
    supplierName: '',
    quantity: 0,
    unit: 'Tablets',
    reorderLevel: 20,
    purchasePrice: 0,
    sellingPrice: 0,
    batchNumber: '',
    manufacturingDate: '',
    expiryDate: '',
  });

  // Stock Adjustment Modal
  const [stockItem, setStockItem] = useState(null);
  const [stockForm, setStockForm] = useState({
    transactionType: 'Purchase',
    quantity: 10,
    reason: '',
  });

  // Supplier Form
  const [supplierForm, setSupplierForm] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
  });

  const loadAll = async () => {
    try {
      const [itemsRes, sumRes, txRes, supRes] = await Promise.all([
        api.get('/inventory', { params: { search, category, alertFilter } }),
        api.get('/inventory/summary'),
        api.get('/inventory/transactions'),
        api.get('/inventory/suppliers'),
      ]);
      setItems(itemsRes.data);
      setSummary(sumRes.data);
      setTransactions(txRes.data);
      setSuppliers(supRes.data);
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to load inventory data.' });
    }
  };

  useEffect(() => {
    loadAll();
  }, [category, alertFilter]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setItemForm({
      itemName: '',
      category: 'Medicine',
      description: '',
      manufacturer: '',
      supplierName: '',
      quantity: 0,
      unit: 'Tablets',
      reorderLevel: 20,
      purchasePrice: 0,
      sellingPrice: 0,
      batchNumber: '',
      manufacturingDate: '',
      expiryDate: '',
    });
    setShowItemModal(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setItemForm({
      itemName: item.itemName,
      category: item.category,
      description: item.description || '',
      manufacturer: item.manufacturer || '',
      supplierName: item.supplierName || '',
      quantity: item.quantity,
      unit: item.unit,
      reorderLevel: item.reorderLevel,
      purchasePrice: item.purchasePrice,
      sellingPrice: item.sellingPrice,
      batchNumber: item.batchNumber || '',
      manufacturingDate: item.manufacturingDate
        ? new Date(item.manufacturingDate).toISOString().split('T')[0]
        : '',
      expiryDate: item.expiryDate ? new Date(item.expiryDate).toISOString().split('T')[0] : '',
    });
    setShowItemModal(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/inventory/${editingItem._id}`, itemForm);
        setFeedback({ type: 'success', text: 'Inventory item updated.' });
      } else {
        await api.post('/inventory', itemForm);
        setFeedback({ type: 'success', text: 'New inventory item added.' });
      }
      setShowItemModal(false);
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Save failed.' });
    }
  };

  const handleStockAdjust = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/inventory/${stockItem._id}/stock`, stockForm);
      setFeedback({ type: 'success', text: data.message });
      setStockItem(null);
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Stock update failed.' });
    }
  };

  const handleDeactivate = async (item) => {
    if (!window.confirm(`Deactivate ${item.itemName}?`)) return;
    try {
      await api.delete(`/inventory/${item._id}`);
      setFeedback({ type: 'success', text: `${item.itemName} deactivated.` });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to deactivate item.' });
    }
  };

  const handleAddSupplier = async (e) => {
    e.preventDefault();
    try {
      await api.post('/inventory/suppliers', supplierForm);
      setSupplierForm({ name: '', contactPerson: '', phone: '', email: '', address: '' });
      setFeedback({ type: 'success', text: 'Supplier added.' });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: 'Could not add supplier.' });
    }
  };

  const getStockStatusLabel = (item) => {
    const now = new Date();
    if (item.expiryDate && new Date(item.expiryDate) < now) return 'Expired';
    if (item.quantity <= item.reorderLevel) return 'Low Stock';
    return 'Available';
  };

  return (
    <div>
      {feedback.text && <div className={`alert alert-${feedback.type}`}>{feedback.text}</div>}

      {/* Inventory Overview Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Inventory Items</div>
            <div className="stat-value">{summary.totalItems}</div>
          </div>
          <div className="stat-icon">
            <Boxes size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Available Stock</div>
            <div className="stat-value">{summary.totalAvailableStock}</div>
          </div>
          <div className="stat-icon green">
            <Boxes size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Low Stock Alerts</div>
            <div className="stat-value">{summary.lowStockCount}</div>
          </div>
          <div className="stat-icon orange">
            <AlertTriangle size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Expired / Near Expiry</div>
            <div className="stat-value">
              {summary.expiredCount} / {summary.nearExpiryCount}
            </div>
          </div>
          <div className="stat-icon red">
            <CalendarX2 size={22} />
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="toolbar no-print">
        <div className="toolbar-filters">
          <button
            type="button"
            className={`btn btn-sm ${subTab === 'items' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setSubTab('items')}
          >
            Inventory Stock
          </button>
          <button
            type="button"
            className={`btn btn-sm ${subTab === 'transactions' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setSubTab('transactions')}
          >
            Stock Movement History
          </button>
          <button
            type="button"
            className={`btn btn-sm ${subTab === 'suppliers' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setSubTab('suppliers')}
          >
            Suppliers
          </button>
        </div>

        <div className="toolbar-filters">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
            <Printer size={15} /> Print Report
          </button>
          <button type="button" className="btn btn-accent btn-sm" onClick={handleOpenAdd}>
            <Plus size={15} /> Add Inventory Item
          </button>
        </div>
      </div>

      {subTab === 'items' && (
        <div className="panel">
          <div className="panel-body">
            <div className="toolbar no-print">
              <div className="toolbar-filters">
                <input
                  type="text"
                  className="form-control search-input"
                  placeholder="Search item, ID, batch..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button type="button" className="btn btn-primary btn-sm" onClick={loadAll}>
                  Search
                </button>
              </div>
              <div className="toolbar-filters">
                <select
                  className="form-control"
                  style={{ width: 'auto' }}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  className="form-control"
                  style={{ width: 'auto' }}
                  value={alertFilter}
                  onChange={(e) => setAlertFilter(e.target.value)}
                >
                  <option value="">All Stock Status</option>
                  <option value="lowStock">Low Stock Only</option>
                  <option value="nearExpiry">Near Expiry (30 Days)</option>
                  <option value="expired">Expired Only</option>
                </select>
              </div>
            </div>

            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Item ID</th>
                    <th>Item Name</th>
                    <th>Category</th>
                    <th>Qty / Unit</th>
                    <th>Batch & Expiry</th>
                    <th>Prices (PKR)</th>
                    <th>Status</th>
                    <th className="no-print">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.itemId}</strong>
                      </td>
                      <td>
                        <div>{item.itemName}</div>
                        <small style={{ color: 'var(--text-muted)' }}>
                          {item.manufacturer || item.supplierName || '—'}
                        </small>
                      </td>
                      <td>{item.category}</td>
                      <td>
                        <strong>{item.quantity}</strong> {item.unit}
                        <br />
                        <small style={{ color: 'var(--text-muted)' }}>
                          Min: {item.reorderLevel}
                        </small>
                      </td>
                      <td>
                        <div>{item.batchNumber || 'N/A'}</div>
                        <small style={{ color: 'var(--text-muted)' }}>
                          Exp:{' '}
                          {item.expiryDate
                            ? new Date(item.expiryDate).toLocaleDateString()
                            : 'N/A'}
                        </small>
                      </td>
                      <td>
                        Buy: {item.purchasePrice} <br />
                        <small>Sell: {item.sellingPrice}</small>
                      </td>
                      <td>
                        <StatusBadge status={getStockStatusLabel(item)} />
                      </td>
                      <td className="no-print">
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-accent btn-sm"
                            onClick={() => {
                              setStockItem(item);
                              setStockForm({ transactionType: 'Purchase', quantity: 10, reason: '' });
                            }}
                          >
                            <ArrowUpDown size={14} /> Stock
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleOpenEdit(item)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeactivate(item)}
                          >
                            Deactivate
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'transactions' && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Stock Movement History</span>
          </div>
          <div className="panel-body table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Item</th>
                  <th>Type</th>
                  <th>Qty</th>
                  <th>Previous → New</th>
                  <th>Performed By</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td>{new Date(tx.createdAt).toLocaleString()}</td>
                    <td>{tx.itemName}</td>
                    <td>
                      <StatusBadge
                        status={tx.transactionType === 'Purchase' ? 'Confirmed' : tx.transactionType}
                      />
                    </td>
                    <td>{tx.quantity}</td>
                    <td>
                      {tx.previousStock} → <strong>{tx.newStock}</strong>
                    </td>
                    <td>{tx.performedByName}</td>
                    <td>{tx.reason || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'suppliers' && (
        <div className="contact-grid">
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Registered Suppliers</span>
            </div>
            <div className="panel-body table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Contact Person</th>
                    <th>Phone</th>
                    <th>Address</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((s) => (
                    <tr key={s._id}>
                      <td><strong>{s.name}</strong></td>
                      <td>{s.contactPerson}</td>
                      <td>{s.phone}</td>
                      <td>{s.address}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Add New Supplier</span>
            </div>
            <div className="panel-body">
              <form onSubmit={handleAddSupplier}>
                <div className="form-group">
                  <label className="form-label">Supplier Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={supplierForm.name}
                    onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })}
                  />
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Contact Person</label>
                    <input
                      type="text"
                      className="form-control"
                      value={supplierForm.contactPerson}
                      onChange={(e) =>
                        setSupplierForm({ ...supplierForm, contactPerson: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={supplierForm.phone}
                      onChange={(e) => setSupplierForm({ ...supplierForm, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={supplierForm.email}
                    onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input
                    type="text"
                    className="form-control"
                    value={supplierForm.address}
                    onChange={(e) => setSupplierForm({ ...supplierForm, address: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Supplier
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Inventory Modal */}
      {showItemModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingItem ? 'Edit Inventory Item' : 'Add Inventory Item'}</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowItemModal(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleSaveItem}>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Item Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={itemForm.itemName}
                      onChange={(e) => setItemForm({ ...itemForm, itemName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select
                      className="form-control"
                      value={itemForm.category}
                      onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Quantity *</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      required
                      value={itemForm.quantity}
                      onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Unit *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={itemForm.unit}
                      onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Low Stock Threshold</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={itemForm.reorderLevel}
                      onChange={(e) => setItemForm({ ...itemForm, reorderLevel: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Manufacturer</label>
                    <input
                      type="text"
                      className="form-control"
                      value={itemForm.manufacturer}
                      onChange={(e) => setItemForm({ ...itemForm, manufacturer: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Supplier Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={itemForm.supplierName}
                      onChange={(e) => setItemForm({ ...itemForm, supplierName: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Purchase Price (PKR)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={itemForm.purchasePrice}
                      onChange={(e) => setItemForm({ ...itemForm, purchasePrice: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Selling Price (PKR)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={itemForm.sellingPrice}
                      onChange={(e) => setItemForm({ ...itemForm, sellingPrice: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Batch Number</label>
                    <input
                      type="text"
                      className="form-control"
                      value={itemForm.batchNumber}
                      onChange={(e) => setItemForm({ ...itemForm, batchNumber: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mfg Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={itemForm.manufacturingDate}
                      onChange={(e) =>
                        setItemForm({ ...itemForm, manufacturingDate: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Expiry Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={itemForm.expiryDate}
                      onChange={(e) => setItemForm({ ...itemForm, expiryDate: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowItemModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Purchase/Usage Modal */}
      {stockItem && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Update Stock: {stockItem.itemName}</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setStockItem(null)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleStockAdjust}>
              <div className="modal-body">
                <p style={{ marginBottom: 14 }}>
                  Current Available Stock:{' '}
                  <strong>
                    {stockItem.quantity} {stockItem.unit}
                  </strong>
                </p>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Transaction Type *</label>
                    <select
                      className="form-control"
                      value={stockForm.transactionType}
                      onChange={(e) =>
                        setStockForm({ ...stockForm, transactionType: e.target.value })
                      }
                    >
                      <option value="Purchase">Stock Purchase (+)</option>
                      <option value="Usage">Department Usage (-)</option>
                      <option value="Adjustment">Set Exact Count</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Quantity *</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      required
                      value={stockForm.quantity}
                      onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Reason / Reference</label>
                  <input
                    type="text"
                    className="form-control"
                    value={stockForm.reason}
                    onChange={(e) => setStockForm({ ...stockForm, reason: e.target.value })}
                    placeholder="e.g. Monthly supplier invoice #102"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setStockItem(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent">
                  Update Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManager;
