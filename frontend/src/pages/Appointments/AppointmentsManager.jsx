import React, { useEffect, useState } from 'react';
import { Check, X, CalendarClock, FileText, Plus } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';

const AppointmentsManager = ({ allowCreate = false }) => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [receiptPreview, setReceiptPreview] = useState(null);
  const [paymentActionBusy, setPaymentActionBusy] = useState('');

  // Modal state for Approve / Reschedule / Reject / Consultation Notes
  const [selectedApt, setSelectedApt] = useState(null);
  const [modalAction, setModalAction] = useState('');
  const [actionForm, setActionForm] = useState({
    confirmedDate: '',
    confirmedTime: '',
    remarks: '',
    consultationNotes: '',
    prescription: '',
  });

  // Create modal state (for Receptionist / Admin / Patient)
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    patientName: '',
    email: '',
    phone: '',
    gender: 'Male',
    age: '',
    department: '',
    doctor: '',
    appointmentDate: '',
    preferredTime: '10:00 AM',
    reason: '',
  });

  const canManageApproval = ['Admin', 'Receptionist'].includes(user?.role);
  const isDoctor = user?.role === 'Doctor';
  const isPatient = user?.role === 'Patient';

  const loadData = async () => {
    setLoading(true);
    try {
      const [aptRes, deptRes, docRes] = await Promise.all([
        api.get('/appointments', {
          params: { status: statusFilter, date: dateFilter, search },
        }),
        api.get('/departments'),
        api.get('/doctors'),
      ]);
      setAppointments(aptRes.data);
      setDepartments(deptRes.data);
      setDoctors(docRes.data);
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to load appointments.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, dateFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const openActionModal = (apt, action) => {
    setSelectedApt(apt);
    setModalAction(action);
    const baseDate = apt.confirmedDate || apt.appointmentDate;
    setActionForm({
      confirmedDate: baseDate ? new Date(baseDate).toISOString().split('T')[0] : '',
      confirmedTime: apt.confirmedTime || apt.preferredTime || '10:00 AM',
      remarks: apt.remarks || '',
      consultationNotes: apt.consultationNotes || '',
      prescription: apt.prescription || '',
    });
  };

  const submitStatusUpdate = async (e) => {
    e.preventDefault();
    if (!selectedApt) return;
    setFeedback({ type: '', text: '' });

    let nextStatus = selectedApt.status;
    let isRescheduled = false;

    if (modalAction === 'approve') nextStatus = 'Confirmed';
    else if (modalAction === 'reschedule') {
      nextStatus = 'Confirmed';
      isRescheduled = true;
    } else if (modalAction === 'reject') nextStatus = 'Rejected';
    else if (modalAction === 'cancel') nextStatus = 'Cancelled';
    else if (modalAction === 'complete') nextStatus = 'Completed';

    try {
      const { data } = await api.put(`/appointments/${selectedApt._id}/status`, {
        status: nextStatus,
        confirmedDate: actionForm.confirmedDate,
        confirmedTime: actionForm.confirmedTime,
        remarks: actionForm.remarks,
        consultationNotes: actionForm.consultationNotes,
        prescription: actionForm.prescription,
        isRescheduled,
      });

      const emailNotice = data.emailResult?.queued
  ? ' Email notification is being processed.'
  : data.emailResult?.configured === false
  ? ' Email notification is not configured.'
  : '';

      setFeedback({ type: 'success', text: `${data.message}.${emailNotice}` });
      setSelectedApt(null);
      loadData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update appointment.',
      });
    }
  };

  const viewPaymentReceipt = async (apt) => {
    try {
      const { data } = await api.get(`/appointments/${apt._id}/payment-receipt`);
      if (!data?.receiptData) {
        throw new Error('The uploaded receipt file is empty or unavailable.');
      }
      setReceiptPreview({ ...data, appointmentRef: apt.appointmentRef });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || err.message || 'Could not load payment receipt.',
      });
    }
  };

  const downloadPaymentReceipt = () => {
    if (!receiptPreview?.receiptData) return;
    const safeName = (receiptPreview.receiptName || `payment-receipt-${receiptPreview.appointmentRef}`)
      .replace(/[\\/:*?"<>|]/g, '_');
    const mimeExtensions = {
      'application/pdf': '.pdf',
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
    };
    const extension = mimeExtensions[receiptPreview.receiptMimeType] || '';
    const filename = !extension || safeName.toLowerCase().endsWith(extension)
      ? safeName
      : `${safeName}${extension}`;
    const link = document.createElement('a');
    link.href = receiptPreview.receiptData;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const reviewPayment = async (apt, status) => {
    const remarks = status === 'Rejected'
      ? window.prompt('Enter a reason for rejecting this payment:', 'Receipt or transaction could not be verified.')
      : window.prompt('Optional verification remarks:', 'Payment verified.');
    if (status === 'Rejected' && remarks === null) return;
    if (status === 'Verified' && remarks === null) return;
    setPaymentActionBusy(apt._id);
    try {
      const { data } = await api.put(`/appointments/${apt._id}/payment-status`, { status, remarks: remarks || '' });
      const emailText = data.emailResult?.queued
  ? ' Patient email notification is being processed.'
  : data.emailResult?.configured === false
  ? ' Email notification is not configured.'
  : '';
      setFeedback({ type: 'success', text: `${data.message}${emailText}` });
      loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Could not update payment status.' });
    } finally {
      setPaymentActionBusy('');
    }
  };

  const handleQuickCancel = async (apt) => {
    if (!window.confirm(`Cancel appointment ${apt.appointmentRef}?`)) return;
    try {
      await api.put(`/appointments/${apt._id}/status`, {
        status: 'Cancelled',
        remarks: `Cancelled by ${user.role}`,
      });
      setFeedback({ type: 'success', text: `Appointment ${apt.appointmentRef} cancelled.` });
      loadData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not cancel appointment.',
      });
    }
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/appointments', createForm);
      setFeedback({ type: 'success', text: data.message });
      setShowCreateModal(false);
      setCreateForm({
        patientName: '',
        email: '',
        phone: '',
        gender: 'Male',
        age: '',
        department: '',
        doctor: '',
        appointmentDate: '',
        preferredTime: '10:00 AM',
        reason: '',
      });
      loadData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to create appointment.',
      });
    }
  };

  return (
    <div>
      {feedback.text && <div className={`alert alert-${feedback.type}`}>{feedback.text}</div>}

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Appointments Management</span>
          {allowCreate && (
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() => setShowCreateModal(true)}
            >
              <Plus size={16} /> New Appointment
            </button>
          )}
        </div>

        <div className="panel-body">
          <div className="toolbar">
            <form onSubmit={handleSearchSubmit} className="toolbar-filters">
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search ref ID, patient, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Search
              </button>
            </form>

            <div className="toolbar-filters">
              <input
                type="date"
                className="form-control"
                style={{ width: 'auto' }}
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
              <select
                className="form-control"
                style={{ width: 'auto' }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Rejected">Rejected</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              {dateFilter && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setDateFilter('')}
                >
                  Clear Date
                </button>
              )}
            </div>
          </div>

          <div className="table-responsive">
            {loading ? (
              <p>Loading appointments...</p>
            ) : appointments.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No appointments found.</p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Patient</th>
                    <th>Department & Doctor</th>
                    <th>Schedule</th>
                    <th>Reason</th>
                    <th>Appointment</th>
                    <th>Payment</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((apt) => (
                    <tr key={apt._id}>
                      <td>
                        <strong>{apt.appointmentRef}</strong>
                      </td>
                      <td>
                        <div>{apt.patientName}</div>
                        <small style={{ color: 'var(--text-muted)' }}>
                          {apt.phone} • {apt.gender}, {apt.age}y
                        </small>
                      </td>
                      <td>
                        <div>{apt.doctor?.fullName || 'N/A'}</div>
                        <small style={{ color: 'var(--text-muted)' }}>{apt.department?.name}</small>
                      </td>
                      <td>
                        <div>
                          {new Date(apt.confirmedDate || apt.appointmentDate).toLocaleDateString()}
                        </div>
                        <small style={{ color: 'var(--text-muted)' }}>
                          {apt.confirmedTime || apt.preferredTime}
                        </small>
                      </td>
                      <td style={{ maxWidth: 200 }}>
                        <div>{apt.reason}</div>
                        {apt.remarks && (
                          <small style={{ color: 'var(--primary-blue)' }}>
                            Remarks: {apt.remarks}
                          </small>
                        )}
                      </td>
                      <td><StatusBadge status={apt.status} /></td>
                      <td>
                        {apt.paymentRequired ? (
                          <div>
                            <StatusBadge status={apt.payment?.status || 'Pending Verification'} />
                            <small style={{ display: 'block', color: 'var(--text-muted)', marginTop: 4 }}>
                              PKR {Number(apt.payment?.amount || 0).toLocaleString('en-PK')} · {apt.payment?.paymentMethod || 'Manual'}
                            </small>
                            {canManageApproval && apt.payment && (
                              <div className="table-actions" style={{ marginTop: 6 }}>
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => viewPaymentReceipt(apt)}>View Receipt</button>
                                {apt.payment.status === 'Pending Verification' && (
                                  <>
                                    <button type="button" className="btn btn-accent btn-sm" disabled={paymentActionBusy === apt._id} onClick={() => reviewPayment(apt, 'Verified')}>Verify</button>
                                    <button type="button" className="btn btn-danger btn-sm" disabled={paymentActionBusy === apt._id} onClick={() => reviewPayment(apt, 'Rejected')}>Reject Payment</button>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        ) : <small style={{ color: 'var(--text-muted)' }}>Not required (staff booking)</small>}
                      </td>
                      <td>
                        <div className="table-actions">
                          {canManageApproval && apt.status === 'Pending' && (!apt.paymentRequired || apt.payment?.status === 'Verified') && (
                            <>
                              <button
                                type="button"
                                className="btn btn-accent btn-sm"
                                title="Approve & Confirm"
                                onClick={() => openActionModal(apt, 'approve')}
                              >
                                <Check size={14} /> Approve
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                title="Reject"
                                onClick={() => openActionModal(apt, 'reject')}
                              >
                                <X size={14} /> Reject
                              </button>
                            </>
                          )}
                          {canManageApproval && apt.status === 'Pending' && apt.paymentRequired && apt.payment?.status !== 'Verified' && (
                            <small style={{ color: 'var(--text-muted)' }}>Verify payment before approval</small>
                          )}
                          {canManageApproval &&
                            (apt.status === 'Confirmed' ||
                              (apt.status === 'Pending' && (!apt.paymentRequired || apt.payment?.status === 'Verified'))) && (
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => openActionModal(apt, 'reschedule')}
                              >
                                <CalendarClock size={14} /> Reschedule
                              </button>
                            )}
                          {canManageApproval &&
                            ['Pending', 'Confirmed'].includes(apt.status) && (
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => handleQuickCancel(apt)}
                              >
                                Cancel
                              </button>
                            )}
                          {isDoctor && ['Confirmed', 'Completed'].includes(apt.status) && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => openActionModal(apt, 'complete')}
                            >
                              <FileText size={14} /> Consultation Notes
                            </button>
                          )}
                          {isPatient && apt.status === 'Pending' && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleQuickCancel(apt)}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {receiptPreview && (
        <div className="modal-backdrop" onClick={() => setReceiptPreview(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Payment Receipt — {receiptPreview.appointmentRef}</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setReceiptPreview(null)}>Close</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
                <p style={{ margin: 0, overflowWrap: 'anywhere' }}>{receiptPreview.receiptName || 'Payment receipt'}</p>
                <button type="button" className="btn btn-primary btn-sm" onClick={downloadPaymentReceipt}>
                  <FileText size={15} /> Download Receipt
                </button>
              </div>
              {receiptPreview.receiptMimeType === 'application/pdf' ? (
                <>
                <p style={{ marginBottom: 10 }}>
                  <a href={receiptPreview.receiptData} target="_blank" rel="noreferrer">Open PDF in a new tab</a>
                </p>
                <iframe
                  title={`Payment receipt ${receiptPreview.appointmentRef}`}
                  src={receiptPreview.receiptData}
                  style={{ display: 'block', width: '100%', height: 'min(70vh, 720px)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: 8, background: '#fff' }}
                />
                </>
              ) : (
                <img
                  src={receiptPreview.receiptData}
                  alt="Patient payment receipt"
                  style={{ display: 'block', width: '100%', maxWidth: '100%', maxHeight: '70vh', margin: '0 auto', objectFit: 'contain', borderRadius: 8 }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action Modal */}
      {selectedApt && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>
                {modalAction === 'approve' && 'Approve & Confirm Appointment'}
                {modalAction === 'reschedule' && 'Reschedule Appointment'}
                {modalAction === 'reject' && 'Reject Appointment'}
                {modalAction === 'complete' && 'Consultation Notes & Status'}
              </h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setSelectedApt(null)}
              >
                Close
              </button>
            </div>
            <form onSubmit={submitStatusUpdate}>
              <div className="modal-body">
                <p style={{ marginBottom: 14 }}>
                  <strong>{selectedApt.appointmentRef}</strong> — {selectedApt.patientName} (
                  {selectedApt.email})
                </p>

                {(modalAction === 'approve' || modalAction === 'reschedule') && (
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Confirmed Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        required
                        value={actionForm.confirmedDate}
                        onChange={(e) =>
                          setActionForm({ ...actionForm, confirmedDate: e.target.value })
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Confirmed Time *</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        value={actionForm.confirmedTime}
                        onChange={(e) =>
                          setActionForm({ ...actionForm, confirmedTime: e.target.value })
                        }
                      />
                    </div>
                  </div>
                )}

                {modalAction !== 'complete' && (
                  <div className="form-group">
                    <label className="form-label">Remarks / Instructions for Patient</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={actionForm.remarks}
                      onChange={(e) => setActionForm({ ...actionForm, remarks: e.target.value })}
                      placeholder="Optional note included in the patient's email notification..."
                    />
                  </div>
                )}

                {modalAction === 'complete' && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Consultation Notes</label>
                      <textarea
                        className="form-control"
                        rows="3"
                        required
                        value={actionForm.consultationNotes}
                        onChange={(e) =>
                          setActionForm({ ...actionForm, consultationNotes: e.target.value })
                        }
                        placeholder="Diagnosis, clinical observations..."
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Prescription / Advice</label>
                      <textarea
                        className="form-control"
                        rows="3"
                        value={actionForm.prescription}
                        onChange={(e) =>
                          setActionForm({ ...actionForm, prescription: e.target.value })
                        }
                        placeholder="Recommended medicines and follow-up..."
                      />
                    </div>
                  </>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setSelectedApt(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save & Notify
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Appointment Modal */}
      {showCreateModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Create Appointment</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowCreateModal(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateAppointment}>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Patient Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={createForm.patientName}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, patientName: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={createForm.email}
                      onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Phone *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={createForm.phone}
                      onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Gender *</label>
                    <select
                      className="form-control"
                      value={createForm.gender}
                      onChange={(e) => setCreateForm({ ...createForm, gender: e.target.value })}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Age *</label>
                    <input
                      type="number"
                      className="form-control"
                      required
                      value={createForm.age}
                      onChange={(e) => setCreateForm({ ...createForm, age: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Department *</label>
                    <select
                      className="form-control"
                      required
                      value={createForm.department}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, department: e.target.value, doctor: '' })
                      }
                    >
                      <option value="">-- Select --</option>
                      {departments.map((d) => (
                        <option key={d._id} value={d._id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Doctor *</label>
                    <select
                      className="form-control"
                      required
                      value={createForm.doctor}
                      onChange={(e) => setCreateForm({ ...createForm, doctor: e.target.value })}
                    >
                      <option value="">-- Select --</option>
                      {doctors
                        .filter((d) => !createForm.department || d.department?._id === createForm.department)
                        .map((d) => (
                          <option key={d._id} value={d._id}>
                            {d.fullName}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Date *</label>
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      className="form-control"
                      required
                      value={createForm.appointmentDate}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, appointmentDate: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Preferred Time *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={createForm.preferredTime}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, preferredTime: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Reason *</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    required
                    value={createForm.reason}
                    onChange={(e) => setCreateForm({ ...createForm, reason: e.target.value })}
                  />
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
                <button type="submit" className="btn btn-accent">
                  Create Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentsManager;
