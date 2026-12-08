import React, { useEffect, useState } from 'react';
import { Users, Plus, Eye } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from './StatusBadge';
import { useAuth } from '../../context/AuthContext';

const PatientsManager = ({ readOnly = false }) => {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    age: '',
    gender: 'Male',
    bloodGroup: 'Unknown',
    address: '',
    emergencyContact: '',
    medicalHistory: '',
  });

  const [detailsModal, setDetailsModal] = useState(null);

  const canModify = !readOnly && ['Admin', 'Receptionist'].includes(user?.role);

  const loadPatients = async () => {
    try {
      const { data } = await api.get('/patients', { params: { search } });
      setPatients(data);
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to load patient records.' });
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({
      fullName: '',
      email: '',
      phone: '',
      age: '',
      gender: 'Male',
      bloodGroup: 'Unknown',
      address: '',
      emergencyContact: '',
      medicalHistory: '',
    });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      fullName: p.fullName,
      email: p.email,
      phone: p.phone,
      age: p.age || '',
      gender: p.gender,
      bloodGroup: p.bloodGroup || 'Unknown',
      address: p.address || '',
      emergencyContact: p.emergencyContact || '',
      medicalHistory: p.medicalHistory || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/patients/${editing._id}`, form);
        setFeedback({ type: 'success', text: 'Patient record updated.' });
      } else {
        await api.post('/patients', form);
        setFeedback({ type: 'success', text: 'New patient registered.' });
      }
      setShowModal(false);
      loadPatients();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Error saving patient.' });
    }
  };

  const handleDeactivate = async (p) => {
    if (!window.confirm(`Change active status for ${p.fullName}?`)) return;
    try {
      await api.delete(`/patients/${p._id}`);
      loadPatients();
    } catch (err) {
      setFeedback({ type: 'error', text: 'Could not update patient status.' });
    }
  };

  const viewHistory = async (p) => {
    try {
      const { data } = await api.get(`/patients/${p._id}`);
      setDetailsModal(data);
    } catch (err) {
      setFeedback({ type: 'error', text: 'Could not load patient history.' });
    }
  };

  return (
    <div>
      {feedback.text && <div className={`alert alert-${feedback.type}`}>{feedback.text}</div>}

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">
            <Users size={18} style={{ verticalAlign: 'middle', marginRight: 8 }} />
            Patient Records
          </span>
          {canModify && (
            <button type="button" className="btn btn-accent btn-sm" onClick={openAdd}>
              <Plus size={15} /> Register Patient
            </button>
          )}
        </div>

        <div className="panel-body">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadPatients();
            }}
            className="toolbar"
          >
            <div className="toolbar-filters">
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search by name, patient ID, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Search
              </button>
            </div>
          </form>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Full Name</th>
                  <th>Contact</th>
                  <th>Age / Gender</th>
                  <th>Blood Group</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((p) => (
                  <tr key={p._id}>
                    <td><strong>{p.patientId}</strong></td>
                    <td>
                      <div>{p.fullName}</div>
                      <small style={{ color: 'var(--text-muted)' }}>{p.address || '—'}</small>
                    </td>
                    <td>
                      <div>{p.phone}</div>
                      <small style={{ color: 'var(--text-muted)' }}>{p.email}</small>
                    </td>
                    <td>{p.age ? `${p.age} yrs` : 'N/A'} / {p.gender}</td>
                    <td>{p.bloodGroup}</td>
                    <td><StatusBadge status={p.isActive ? 'Active' : 'Inactive'} /></td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => viewHistory(p)}
                        >
                          <Eye size={14} /> History
                        </button>
                        {canModify && (
                          <>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => openEdit(p)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeactivate(p)}
                            >
                              {p.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editing ? 'Update Patient Info' : 'Register New Patient'}</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowModal(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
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
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Age</label>
                    <input
                      type="number"
                      className="form-control"
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Gender *</label>
                    <select
                      className="form-control"
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Blood Group</label>
                    <select
                      className="form-control"
                      value={form.bloodGroup}
                      onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                    >
                      {['Unknown', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Emergency Contact</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.emergencyContact}
                      onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Medical History / Allergies</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={form.medicalHistory}
                    onChange={(e) => setForm({ ...form, medicalHistory: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Modal */}
      {detailsModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>
                {detailsModal.patient.fullName} ({detailsModal.patient.patientId})
              </h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setDetailsModal(null)}
              >
                Close
              </button>
            </div>
            <div className="modal-body">
              <p>
                <strong>Phone:</strong> {detailsModal.patient.phone} | <strong>Email:</strong>{' '}
                {detailsModal.patient.email}
              </p>
              <p style={{ marginBottom: 14 }}>
                <strong>Medical History:</strong> {detailsModal.patient.medicalHistory || 'None recorded'}
              </p>
              <h4 style={{ marginBottom: 8 }}>Appointment History</h4>
              {detailsModal.appointments.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No appointments found.</p>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Ref</th>
                      <th>Doctor</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailsModal.appointments.map((a) => (
                      <tr key={a._id}>
                        <td>{a.appointmentRef}</td>
                        <td>{a.doctor?.fullName}</td>
                        <td>{new Date(a.appointmentDate).toLocaleDateString()}</td>
                        <td><StatusBadge status={a.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientsManager;
