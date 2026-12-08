import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Building2,
  CalendarCheck,
  Boxes,
  Pill,
  FlaskConical,
  Receipt,
  BarChart3,
  Mail,
  Settings,
  Activity,
  Bell,
  UserCog,
  Plus,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import PatientsManager from '../../components/common/PatientsManager';
import ReportsPanel from '../../components/common/ReportsPanel';
import NotificationsPanel from '../../components/common/NotificationsPanel';
import AppointmentsManager from '../Appointments/AppointmentsManager';
import InventoryManager from '../Inventory/InventoryManager';
import PharmacyManager from '../Pharmacy/PharmacyManager';
import LaboratoryManager from '../Laboratory/LaboratoryManager';
import BillingManager from '../Billing/BillingManager';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const navItems = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'appointments', label: 'Appointments', icon: CalendarCheck },
  { id: 'doctors', label: 'Doctors', icon: Stethoscope },
  { id: 'patients', label: 'Patients', icon: Users },
  { id: 'staff', label: 'Hospital Staff', icon: UserCog },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'inventory', label: 'Medical Inventory', icon: Boxes },
  { id: 'pharmacy', label: 'Pharmacy', icon: Pill },
  { id: 'laboratory', label: 'Laboratory', icon: FlaskConical },
  { id: 'billing', label: 'Billing & Payments', icon: Receipt },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'messages', label: 'Contact Messages', icon: Mail },
  { id: 'settings', label: 'Hospital Settings', icon: Settings },
  { id: 'activity', label: 'System Activity', icon: Activity },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

const AdminDashboard = () => {
  const { loadHospitalSettings } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState({ stats: {}, recentAppointments: [] });
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Doctors state
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [doctorForm, setDoctorForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    specialization: '',
    department: '',
    qualification: '',
    experience: 5,
    consultationFee: 1500,
    profilePicture: '',
    bio: '',
    createLoginAccount: true,
    password: 'Password@123',
  });

  // Department modal state
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [deptForm, setDeptForm] = useState({ name: '', code: '', description: '', headOfDepartment: '' });

  // Staff / Users state
  const [staffList, setStaffList] = useState([]);
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Receptionist',
    password: 'Password@123',
  });

  // Contact messages, Hospital Settings, Activity Logs
  const [messages, setMessages] = useState([]);
  const [settingsForm, setSettingsForm] = useState(null);
  const [activityLogs, setActivityLogs] = useState([]);

  const loadOverview = async () => {
    try {
      const { data } = await api.get('/dashboard/overview');
      setOverview(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadDoctorsAndDepts = async () => {
    const [docRes, deptRes] = await Promise.all([
      api.get('/doctors', { params: { all: 'true' } }),
      api.get('/departments', { params: { all: 'true' } }),
    ]);
    setDoctors(docRes.data);
    setDepartments(deptRes.data);
  };

  useEffect(() => {
    if (activeTab === 'overview') loadOverview();
    if (activeTab === 'doctors' || activeTab === 'departments') loadDoctorsAndDepts();
    if (activeTab === 'staff') api.get('/users').then((r) => setStaffList(r.data));
    if (activeTab === 'messages') api.get('/contact').then((r) => setMessages(r.data));
    if (activeTab === 'settings') api.get('/settings').then((r) => setSettingsForm(r.data));
    if (activeTab === 'activity') api.get('/activity-logs').then((r) => setActivityLogs(r.data));
  }, [activeTab]);

  // Doctor CRUD handlers
  const handleSaveDoctor = async (e) => {
    e.preventDefault();
    try {
      if (editingDoctor) {
        await api.put(`/doctors/${editingDoctor._id}`, doctorForm);
        setFeedback({ type: 'success', text: 'Doctor updated successfully.' });
      } else {
        await api.post('/doctors', doctorForm);
        setFeedback({ type: 'success', text: 'Doctor added successfully.' });
      }
      setShowDoctorModal(false);
      loadDoctorsAndDepts();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Error saving doctor.' });
    }
  };

  const handleToggleDoctor = async (doc) => {
    await api.delete(`/doctors/${doc._id}`);
    loadDoctorsAndDepts();
  };

  // Department CRUD handlers
  const handleSaveDept = async (e) => {
    e.preventDefault();
    try {
      if (editingDept) {
        await api.put(`/departments/${editingDept._id}`, deptForm);
        setFeedback({ type: 'success', text: 'Department updated.' });
      } else {
        await api.post('/departments', deptForm);
        setFeedback({ type: 'success', text: 'Department added.' });
      }
      setShowDeptModal(false);
      loadDoctorsAndDepts();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Error saving department.' });
    }
  };

  const handleDeleteDept = async (id) => {
    if (!window.confirm('Delete this department?')) return;
    await api.delete(`/departments/${id}`);
    loadDoctorsAndDepts();
  };

  // Staff CRUD handlers
  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users', staffForm);
      setFeedback({ type: 'success', text: 'Staff user created.' });
      setShowStaffModal(false);
      const { data } = await api.get('/users');
      setStaffList(data);
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Could not create user.' });
    }
  };

  const handleToggleUserActive = async (u) => {
    await api.put(`/users/${u._id}`, { isActive: !u.isActive });
    const { data } = await api.get('/users');
    setStaffList(data);
  };

  // Hospital Settings Save
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.put('/settings', settingsForm);
      await loadHospitalSettings();
      setFeedback({ type: 'success', text: 'Hospital information updated across website.' });
    } catch (err) {
      setFeedback({ type: 'error', text: 'Could not update hospital settings.' });
    }
  };

  const stats = overview.stats || {};

  return (
    <DashboardLayout
      title="Admin Control Portal"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(tab) => {
        setFeedback({ type: '', text: '' });
        setActiveTab(tab);
      }}
    >
      {feedback.text && <div className={`alert alert-${feedback.type}`}>{feedback.text}</div>}

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div>
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Patients</div>
                <div className="stat-value">{stats.totalPatients ?? 0}</div>
              </div>
              <div className="stat-icon"><Users size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Doctors</div>
                <div className="stat-value">{stats.totalDoctors ?? 0}</div>
              </div>
              <div className="stat-icon green"><Stethoscope size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Appointments</div>
                <div className="stat-value">{stats.totalAppointments ?? 0}</div>
              </div>
              <div className="stat-icon"><CalendarCheck size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Pending Appointments</div>
                <div className="stat-value">{stats.pendingAppointments ?? 0}</div>
              </div>
              <div className="stat-icon orange"><CalendarCheck size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Confirmed Appointments</div>
                <div className="stat-value">{stats.confirmedAppointments ?? 0}</div>
              </div>
              <div className="stat-icon green"><CalendarCheck size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Departments</div>
                <div className="stat-value">{stats.totalDepartments ?? 0}</div>
              </div>
              <div className="stat-icon"><Building2 size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Available Medicines</div>
                <div className="stat-value">{stats.availableMedicines ?? 0}</div>
              </div>
              <div className="stat-icon green"><Pill size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Low Stock Medicines</div>
                <div className="stat-value">{stats.lowStockMedicines ?? 0}</div>
              </div>
              <div className="stat-icon red"><Boxes size={22} /></div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Recent Appointment Requests</span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setActiveTab('appointments')}
              >
                Manage All
              </button>
            </div>
            <div className="panel-body table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ref</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Department</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(overview.recentAppointments || []).map((a) => (
                    <tr key={a._id}>
                      <td><strong>{a.appointmentRef}</strong></td>
                      <td>{a.patientName}</td>
                      <td>{a.doctor?.fullName}</td>
                      <td>{a.department?.name}</td>
                      <td>{new Date(a.appointmentDate).toLocaleDateString()}</td>
                      <td><StatusBadge status={a.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'appointments' && <AppointmentsManager allowCreate />}

      {/* DOCTORS MANAGEMENT */}
      {activeTab === 'doctors' && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Doctor Management</span>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() => {
                setEditingDoctor(null);
                setDoctorForm({
                  fullName: '',
                  email: '',
                  phone: '',
                  specialization: '',
                  department: departments[0]?._id || '',
                  qualification: '',
                  experience: 5,
                  consultationFee: 1500,
                  profilePicture: '',
                  bio: '',
                  createLoginAccount: true,
                  password: 'Password@123',
                });
                setShowDoctorModal(true);
              }}
            >
              <Plus size={15} /> Add Doctor
            </button>
          </div>
          <div className="panel-body table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name & Qualification</th>
                  <th>Department</th>
                  <th>Contact</th>
                  <th>Fee (PKR)</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d) => (
                  <tr key={d._id}>
                    <td><strong>{d.doctorId}</strong></td>
                    <td>
                      <div>{d.fullName}</div>
                      <small style={{ color: 'var(--text-muted)' }}>
                        {d.specialization} • {d.qualification}
                      </small>
                    </td>
                    <td>{d.department?.name}</td>
                    <td>
                      <div>{d.phone}</div>
                      <small>{d.email}</small>
                    </td>
                    <td>PKR {d.consultationFee}</td>
                    <td><StatusBadge status={d.isActive ? 'Active' : 'Inactive'} /></td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setEditingDoctor(d);
                            setDoctorForm({
                              ...d,
                              department: d.department?._id || '',
                            });
                            setShowDoctorModal(true);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleToggleDoctor(d)}
                        >
                          {d.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'patients' && <PatientsManager />}

      {/* HOSPITAL STAFF / USERS */}
      {activeTab === 'staff' && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Hospital Users & Staff Accounts</span>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() => setShowStaffModal(true)}
            >
              <Plus size={15} /> Add Staff Account
            </button>
          </div>
          <div className="panel-body table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {staffList.map((u) => (
                  <tr key={u._id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td><span className="badge badge-info">{u.role}</span></td>
                    <td><StatusBadge status={u.isActive ? 'Active' : 'Inactive'} /></td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleToggleUserActive(u)}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DEPARTMENTS */}
      {activeTab === 'departments' && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Departments Management</span>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() => {
                setEditingDept(null);
                setDeptForm({ name: '', code: '', description: '', headOfDepartment: '' });
                setShowDeptModal(true);
              }}
            >
              <Plus size={15} /> Add Department
            </button>
          </div>
          <div className="panel-body table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Head of Department</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((d) => (
                  <tr key={d._id}>
                    <td><strong>{d.code}</strong></td>
                    <td>{d.name}</td>
                    <td>{d.headOfDepartment || '—'}</td>
                    <td style={{ maxWidth: 320 }}>{d.description}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setEditingDept(d);
                            setDeptForm(d);
                            setShowDeptModal(true);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteDept(d._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'inventory' && <InventoryManager />}
      {activeTab === 'pharmacy' && <PharmacyManager />}
      {activeTab === 'laboratory' && <LaboratoryManager />}
      {activeTab === 'billing' && <BillingManager />}
      {activeTab === 'reports' && <ReportsPanel />}

      {/* CONTACT MESSAGES */}
      {activeTab === 'messages' && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Website Contact Inquiries</span>
          </div>
          <div className="panel-body table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>From</th>
                  <th>Subject & Message</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((m) => (
                  <tr key={m._id}>
                    <td>{new Date(m.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div><strong>{m.name}</strong></div>
                      <small>{m.email} • {m.phone}</small>
                    </td>
                    <td style={{ maxWidth: 340 }}>
                      <div><strong>{m.subject}</strong></div>
                      <small>{m.message}</small>
                    </td>
                    <td><StatusBadge status={m.status} /></td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={async () => {
                          await api.put(`/contact/${m._id}`, { status: 'Replied' });
                          const { data } = await api.get('/contact');
                          setMessages(data);
                        }}
                      >
                        Mark Replied
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* HOSPITAL SETTINGS */}
      {activeTab === 'settings' && settingsForm && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Centralized Hospital Information & Content</span>
          </div>
          <div className="panel-body">
            <form onSubmit={handleSaveSettings}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Hospital Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={settingsForm.hospitalName || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, hospitalName: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Phone</label>
                  <input
                    type="text"
                    className="form-control"
                    value={settingsForm.phone || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    value={settingsForm.email || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Website URL</label>
                  <input
                    type="text"
                    className="form-control"
                    value={settingsForm.website || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, website: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input
                    type="text"
                    className="form-control"
                    value={settingsForm.address || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, address: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Working Hours</label>
                  <input
                    type="text"
                    className="form-control"
                    value={settingsForm.workingHours || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, workingHours: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Hero Headline</label>
                <input
                  type="text"
                  className="form-control"
                  value={settingsForm.heroHeadline || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroHeadline: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">About Summary</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={settingsForm.aboutSummary || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, aboutSummary: e.target.value })
                  }
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Save Hospital Settings
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SYSTEM ACTIVITY */}
      {activeTab === 'activity' && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">System Activity Log</span>
          </div>
          <div className="panel-body table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>User</th>
                  <th>Role</th>
                  <th>Module</th>
                  <th>Action</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {activityLogs.map((log) => (
                  <tr key={log._id}>
                    <td>{new Date(log.createdAt).toLocaleString()}</td>
                    <td>{log.userName}</td>
                    <td><span className="badge badge-info">{log.userRole}</span></td>
                    <td>{log.module}</td>
                    <td><strong>{log.action}</strong></td>
                    <td>{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'notifications' && <NotificationsPanel />}

      {/* Doctor Modal */}
      {showDoctorModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowDoctorModal(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleSaveDoctor}>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={doctorForm.fullName}
                      onChange={(e) => setDoctorForm({ ...doctorForm, fullName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={doctorForm.email}
                      onChange={(e) => setDoctorForm({ ...doctorForm, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Phone *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={doctorForm.phone}
                      onChange={(e) => setDoctorForm({ ...doctorForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department *</label>
                    <select
                      className="form-control"
                      required
                      value={doctorForm.department}
                      onChange={(e) =>
                        setDoctorForm({ ...doctorForm, department: e.target.value })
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
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Specialization *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={doctorForm.specialization}
                      onChange={(e) =>
                        setDoctorForm({ ...doctorForm, specialization: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Qualification *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={doctorForm.qualification}
                      onChange={(e) =>
                        setDoctorForm({ ...doctorForm, qualification: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Experience (Years)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={doctorForm.experience}
                      onChange={(e) =>
                        setDoctorForm({ ...doctorForm, experience: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Consultation Fee (PKR)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={doctorForm.consultationFee}
                      onChange={(e) =>
                        setDoctorForm({ ...doctorForm, consultationFee: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Photo URL / Path (optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="/images/hospital/doctor.jpg"
                    value={doctorForm.profilePicture}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, profilePicture: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowDoctorModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Doctor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Department Modal */}
      {showDeptModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingDept ? 'Edit Department' : 'Add Department'}</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowDeptModal(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleSaveDept}>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Department Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={deptForm.name}
                      onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Code</label>
                    <input
                      type="text"
                      className="form-control"
                      value={deptForm.code}
                      onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Head of Department</label>
                  <input
                    type="text"
                    className="form-control"
                    value={deptForm.headOfDepartment}
                    onChange={(e) =>
                      setDeptForm({ ...deptForm, headOfDepartment: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    required
                    value={deptForm.description}
                    onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowDeptModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff User Modal */}
      {showStaffModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Create Staff / Portal Account</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowStaffModal(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateStaff}>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={staffForm.name}
                      onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={staffForm.email}
                      onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Role *</label>
                    <select
                      className="form-control"
                      value={staffForm.role}
                      onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                    >
                      <option value="Receptionist">Receptionist</option>
                      <option value="Inventory Staff">Inventory Staff</option>
                      <option value="Doctor">Doctor</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input
                      type="text"
                      className="form-control"
                      value={staffForm.phone}
                      onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Password *</label>
                    <input
                      type="password"
                      className="form-control"
                      required
                      value={staffForm.password}
                      onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowStaffModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent">
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
