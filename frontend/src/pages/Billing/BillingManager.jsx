import React, { useEffect, useState } from 'react';
import { Receipt, Plus, CreditCard, Printer } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';

const BillingManager = () => {
  const { user, hospitalSettings } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [patients, setPatients] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [invForm, setInvForm] = useState({
    patient: '',
    consultationCharges: 1500,
    laboratoryCharges: 0,
    medicineCharges: 0,
    otherCharges: 0,
    discount: 0,
    paidAmount: 0,
    paymentMethod: 'Cash',
    notes: '',
  });

  const [payInvoice, setPayInvoice] = useState(null);
  const [payForm, setPayForm] = useState({ amount: 0, paymentMethod: 'Cash', notes: '' });
  const [printInvoice, setPrintInvoice] = useState(null);

  const canManage = ['Admin', 'Receptionist'].includes(user?.role);

  const loadBilling = async () => {
    try {
      const invRes = await api.get('/billing/invoices', { params: { status: statusFilter } });
      setInvoices(invRes.data);
      if (canManage) {
        const patRes = await api.get('/patients');
        setPatients(patRes.data);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to load invoices.' });
    }
  };

  useEffect(() => {
    loadBilling();
  }, [statusFilter]);

  const computedTotal = Math.max(
    0,
    Number(invForm.consultationCharges || 0) +
      Number(invForm.laboratoryCharges || 0) +
      Number(invForm.medicineCharges || 0) +
      Number(invForm.otherCharges || 0) -
      Number(invForm.discount || 0)
  );

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    try {
      await api.post('/billing/invoices', invForm);
      setFeedback({ type: 'success', text: 'Invoice generated successfully.' });
      setShowCreateModal(false);
      loadBilling();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Error creating invoice.' });
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/billing/invoices/${payInvoice._id}/pay`, payForm);
      setFeedback({ type: 'success', text: 'Payment recorded successfully.' });
      setPayInvoice(null);
      loadBilling();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Payment failed.' });
    }
  };

  return (
    <div>
      {feedback.text && <div className={`alert alert-${feedback.type}`}>{feedback.text}</div>}

      <div className="toolbar no-print">
        <select
          className="form-control"
          style={{ width: 'auto' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Payment Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Partially Paid">Partially Paid</option>
          <option value="Unpaid">Unpaid</option>
        </select>

        {canManage && (
          <button
            type="button"
            className="btn btn-accent btn-sm"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={15} /> Generate Invoice
          </button>
        )}
      </div>

      {/* Printable single invoice view */}
      {printInvoice && (
        <div className="panel" style={{ border: '2px solid var(--primary-dark)' }}>
          <div className="panel-header">
            <div>
              <h3>{hospitalSettings.name} — Patient Invoice</h3>
              <small>
                {hospitalSettings.address} | {hospitalSettings.phone}
              </small>
            </div>
            <div className="no-print" style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => window.print()}
              >
                <Printer size={14} /> Print Now
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setPrintInvoice(null)}
              >
                Close Preview
              </button>
            </div>
          </div>
          <div className="panel-body">
            <p>
              <strong>Invoice #:</strong> {printInvoice.invoiceNumber} &nbsp;|&nbsp;{' '}
              <strong>Date:</strong> {new Date(printInvoice.createdAt).toLocaleDateString()}
            </p>
            <p style={{ marginBottom: 14 }}>
              <strong>Patient:</strong> {printInvoice.patientName} (
              {printInvoice.patient?.patientId || 'N/A'})
            </p>
            <table className="data-table">
              <tbody>
                <tr>
                  <td>Consultation Charges</td>
                  <td>PKR {printInvoice.consultationCharges}</td>
                </tr>
                <tr>
                  <td>Laboratory Charges</td>
                  <td>PKR {printInvoice.laboratoryCharges}</td>
                </tr>
                <tr>
                  <td>Medicine Charges</td>
                  <td>PKR {printInvoice.medicineCharges}</td>
                </tr>
                <tr>
                  <td>Other Charges</td>
                  <td>PKR {printInvoice.otherCharges}</td>
                </tr>
                <tr>
                  <td>Discount</td>
                  <td>- PKR {printInvoice.discount}</td>
                </tr>
                <tr>
                  <th>Total Amount</th>
                  <th>PKR {printInvoice.totalAmount}</th>
                </tr>
                <tr>
                  <td>Paid Amount</td>
                  <td>PKR {printInvoice.paidAmount}</td>
                </tr>
                <tr>
                  <th>Balance Due</th>
                  <th>PKR {Math.max(0, printInvoice.totalAmount - printInvoice.paidAmount)}</th>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="panel no-print">
        <div className="panel-header">
          <span className="panel-title">
            <Receipt size={18} style={{ verticalAlign: 'middle', marginRight: 8 }} />
            Billing & Payment Records
          </span>
        </div>
        <div className="panel-body table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Patient</th>
                <th>Total (PKR)</th>
                <th>Paid (PKR)</th>
                <th>Balance</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => {
                const balance = Math.max(0, inv.totalAmount - inv.paidAmount);
                return (
                  <tr key={inv._id}>
                    <td><strong>{inv.invoiceNumber}</strong></td>
                    <td>{inv.patientName}</td>
                    <td>PKR {inv.totalAmount}</td>
                    <td>PKR {inv.paidAmount}</td>
                    <td>PKR {balance}</td>
                    <td><StatusBadge status={inv.paymentStatus} /></td>
                    <td>
                      <div className="table-actions">
                        {canManage && inv.paymentStatus !== 'Paid' && (
                          <button
                            type="button"
                            className="btn btn-accent btn-sm"
                            onClick={() => {
                              setPayInvoice(inv);
                              setPayForm({ amount: balance, paymentMethod: 'Cash', notes: '' });
                            }}
                          >
                            <CreditCard size={14} /> Record Payment
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setPrintInvoice(inv)}
                        >
                          <Printer size={14} /> Print
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Invoice Modal */}
      {showCreateModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Generate Patient Invoice</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowCreateModal(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateInvoice}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Select Patient *</label>
                  <select
                    className="form-control"
                    required
                    value={invForm.patient}
                    onChange={(e) => setInvForm({ ...invForm, patient: e.target.value })}
                  >
                    <option value="">-- Select Patient --</option>
                    {patients.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.patientId} - {p.fullName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Consultation Charges</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={invForm.consultationCharges}
                      onChange={(e) =>
                        setInvForm({ ...invForm, consultationCharges: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Laboratory Charges</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={invForm.laboratoryCharges}
                      onChange={(e) =>
                        setInvForm({ ...invForm, laboratoryCharges: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Medicine Charges</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={invForm.medicineCharges}
                      onChange={(e) =>
                        setInvForm({ ...invForm, medicineCharges: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Other Charges</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={invForm.otherCharges}
                      onChange={(e) => setInvForm({ ...invForm, otherCharges: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Discount</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={invForm.discount}
                      onChange={(e) => setInvForm({ ...invForm, discount: e.target.value })}
                    />
                  </div>
                </div>
                <div className="alert alert-info">
                  Calculated Net Total: <strong>PKR {computedTotal}</strong>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Initial Paid Amount</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={invForm.paidAmount}
                      onChange={(e) => setInvForm({ ...invForm, paidAmount: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Payment Method</label>
                    <select
                      className="form-control"
                      value={invForm.paymentMethod}
                      onChange={(e) => setInvForm({ ...invForm, paymentMethod: e.target.value })}
                    >
                      <option value="Cash">Cash</option>
                      <option value="Card">Card</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Mobile Wallet">Mobile Wallet</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {payInvoice && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Record Payment ({payInvoice.invoiceNumber})</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setPayInvoice(null)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleRecordPayment}>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Amount (PKR) *</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      required
                      value={payForm.amount}
                      onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Payment Method</label>
                    <select
                      className="form-control"
                      value={payForm.paymentMethod}
                      onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}
                    >
                      <option value="Cash">Cash</option>
                      <option value="Card">Card</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Mobile Wallet">Mobile Wallet</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <input
                    type="text"
                    className="form-control"
                    value={payForm.notes}
                    onChange={(e) => setPayForm({ ...payForm, notes: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setPayInvoice(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent">
                  Save Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingManager;
