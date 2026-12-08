import React, { useEffect, useState } from 'react';
import { Pill, Plus, ShoppingBag } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';

const PharmacyManager = () => {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState([]);
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [subTab, setSubTab] = useState('medicines');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [showAddModal, setShowAddModal] = useState(false);
  const [medForm, setMedForm] = useState({
    brandName: '',
    genericName: '',
    category: 'Antibiotic',
    dosageForm: 'Tablet',
    strength: '',
    quantity: 50,
    unit: 'Tablets',
    purchasePrice: 10,
    sellingPrice: 15,
    expiryDate: '',
  });

  const [dispenseTarget, setDispenseTarget] = useState(null);
  const [dispenseForm, setDispenseForm] = useState({
    quantity: 1,
    patientName: '',
    notes: '',
  });

  const canModify = ['Admin', 'Inventory Staff'].includes(user?.role);

  const loadPharmacy = async () => {
    try {
      const [medRes, histRes] = await Promise.all([
        api.get('/pharmacy/medicines', { params: { search, category } }),
        canModify ? api.get('/pharmacy/dispense-history') : Promise.resolve({ data: [] }),
      ]);
      setMedicines(medRes.data);
      setHistory(histRes.data);
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to load pharmacy records.' });
    }
  };

  useEffect(() => {
    loadPharmacy();
  }, [category]);

  const handleCreateMedicine = async (e) => {
    e.preventDefault();
    try {
      await api.post('/pharmacy/medicines', medForm);
      setFeedback({ type: 'success', text: 'Medicine added & synced with inventory.' });
      setShowAddModal(false);
      loadPharmacy();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Error saving medicine.' });
    }
  };

  const handleDispense = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/pharmacy/dispense', {
        medicineId: dispenseTarget._id,
        ...dispenseForm,
      });
      setFeedback({ type: 'success', text: data.message });
      setDispenseTarget(null);
      loadPharmacy();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not dispense medicine.',
      });
    }
  };

  return (
    <div>
      {feedback.text && <div className={`alert alert-${feedback.type}`}>{feedback.text}</div>}

      <div className="toolbar">
        <div className="toolbar-filters">
          <button
            type="button"
            className={`btn btn-sm ${subTab === 'medicines' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setSubTab('medicines')}
          >
            <Pill size={15} /> Medicine Stock
          </button>
          {canModify && (
            <button
              type="button"
              className={`btn btn-sm ${subTab === 'history' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setSubTab('history')}
            >
              Dispensing Records
            </button>
          )}
        </div>

        {canModify && (
          <button
            type="button"
            className="btn btn-accent btn-sm"
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={15} /> Add Medicine
          </button>
        )}
      </div>

      {subTab === 'medicines' && (
        <div className="panel">
          <div className="panel-body">
            <div className="toolbar">
              <div className="toolbar-filters">
                <input
                  type="text"
                  className="form-control search-input"
                  placeholder="Search brand, generic name, code..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button type="button" className="btn btn-primary btn-sm" onClick={loadPharmacy}>
                  Search
                </button>
              </div>
              <select
                className="form-control"
                style={{ width: 'auto' }}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="All">All Medicine Categories</option>
                <option value="Antibiotic">Antibiotic</option>
                <option value="Analgesic">Analgesic</option>
                <option value="Antipyretic">Antipyretic</option>
                <option value="Cardiovascular">Cardiovascular</option>
                <option value="Gastrointestinal">Gastrointestinal</option>
                <option value="Vitamin & Supplement">Vitamin & Supplement</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Brand / Generic</th>
                    <th>Category</th>
                    <th>Dosage</th>
                    <th>Available Stock</th>
                    <th>Expiry</th>
                    <th>Status</th>
                    {canModify && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {medicines.map((m) => {
                    const inv = m.inventoryItem;
                    const qty = inv?.quantity ?? 0;
                    const isLow = inv ? qty <= inv.reorderLevel : false;
                    return (
                      <tr key={m._id}>
                        <td><strong>{m.medicineCode}</strong></td>
                        <td>
                          <div>{m.brandName} {m.strength}</div>
                          <small style={{ color: 'var(--text-muted)' }}>{m.genericName}</small>
                        </td>
                        <td>{m.category}</td>
                        <td>{m.dosageForm}</td>
                        <td>
                          <strong>{qty}</strong> {inv?.unit || 'Units'}
                        </td>
                        <td>
                          {inv?.expiryDate
                            ? new Date(inv.expiryDate).toLocaleDateString()
                            : 'N/A'}
                        </td>
                        <td>
                          <StatusBadge status={isLow ? 'Low Stock' : 'Available'} />
                        </td>
                        {canModify && (
                          <td>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => {
                                setDispenseTarget(m);
                                setDispenseForm({ quantity: 1, patientName: '', notes: '' });
                              }}
                            >
                              <ShoppingBag size={14} /> Dispense
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'history' && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Medicine Dispensing Records</span>
          </div>
          <div className="panel-body table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Medicine</th>
                  <th>Patient</th>
                  <th>Qty Dispensed</th>
                  <th>Remaining Stock</th>
                  <th>Dispensed By</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h._id}>
                    <td>{new Date(h.createdAt).toLocaleString()}</td>
                    <td>{h.itemName}</td>
                    <td>{h.patientName || 'Walk-in'}</td>
                    <td>{h.quantity}</td>
                    <td>{h.newStock}</td>
                    <td>{h.performedByName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Add Pharmacy Medicine</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowAddModal(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateMedicine}>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Brand Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={medForm.brandName}
                      onChange={(e) => setMedForm({ ...medForm, brandName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Generic Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={medForm.genericName}
                      onChange={(e) => setMedForm({ ...medForm, genericName: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                      className="form-control"
                      value={medForm.category}
                      onChange={(e) => setMedForm({ ...medForm, category: e.target.value })}
                    >
                      <option value="Antibiotic">Antibiotic</option>
                      <option value="Analgesic">Analgesic</option>
                      <option value="Antipyretic">Antipyretic</option>
                      <option value="Cardiovascular">Cardiovascular</option>
                      <option value="Gastrointestinal">Gastrointestinal</option>
                      <option value="Vitamin & Supplement">Vitamin & Supplement</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Dosage Form</label>
                    <select
                      className="form-control"
                      value={medForm.dosageForm}
                      onChange={(e) => setMedForm({ ...medForm, dosageForm: e.target.value })}
                    >
                      <option value="Tablet">Tablet</option>
                      <option value="Capsule">Capsule</option>
                      <option value="Syrup">Syrup</option>
                      <option value="Injection">Injection</option>
                      <option value="Ointment">Ointment</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Strength</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. 500mg"
                      value={medForm.strength}
                      onChange={(e) => setMedForm({ ...medForm, strength: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Initial Stock *</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      required
                      value={medForm.quantity}
                      onChange={(e) => setMedForm({ ...medForm, quantity: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Selling Price (PKR)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={medForm.sellingPrice}
                      onChange={(e) => setMedForm({ ...medForm, sellingPrice: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Expiry Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={medForm.expiryDate}
                      onChange={(e) => setMedForm({ ...medForm, expiryDate: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Medicine
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {dispenseTarget && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Dispense {dispenseTarget.brandName}</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setDispenseTarget(null)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleDispense}>
              <div className="modal-body">
                <p style={{ marginBottom: 14 }}>
                  Available Stock:{' '}
                  <strong>
                    {dispenseTarget.inventoryItem?.quantity || 0}{' '}
                    {dispenseTarget.inventoryItem?.unit || 'Units'}
                  </strong>
                </p>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Patient Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={dispenseForm.patientName}
                      onChange={(e) =>
                        setDispenseForm({ ...dispenseForm, patientName: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Quantity *</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      required
                      value={dispenseForm.quantity}
                      onChange={(e) =>
                        setDispenseForm({ ...dispenseForm, quantity: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <input
                    type="text"
                    className="form-control"
                    value={dispenseForm.notes}
                    onChange={(e) => setDispenseForm({ ...dispenseForm, notes: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setDispenseTarget(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent">
                  Confirm Dispense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PharmacyManager;
