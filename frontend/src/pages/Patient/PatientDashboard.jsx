import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  CalendarPlus,
  CalendarCheck,
  Stethoscope,
  FlaskConical,
  Receipt,
  UserCircle,
  Bell,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import NotificationsPanel from '../../components/common/NotificationsPanel';
import AppointmentsManager from '../Appointments/AppointmentsManager';
import LaboratoryManager from '../Laboratory/LaboratoryManager';
import BillingManager from '../Billing/BillingManager';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const navItems = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'book', label: 'Book Appointment', icon: CalendarPlus },
  { id: 'appointments', label: 'My Appointments', icon: CalendarCheck },
  { id: 'doctors', label: 'Doctor Information', icon: Stethoscope },
  { id: 'lab', label: 'Lab Reports', icon: FlaskConical },
  { id: 'billing', label: 'My Invoices', icon: Receipt },
  { id: 'profile', label: 'My Profile', icon: UserCircle },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

const PatientDashboard = () => {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState({ stats: {}, recentAppointments: [] });
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const todayISO = new Date().toISOString().split('T')[0];

  const [bookForm, setBookForm] = useState({
    patientName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    gender: user?.patientProfile?.gender || 'Male',
    age: user?.patientProfile?.age || 25,
    department: '',
    doctor: '',
    appointmentDate: '',
    preferredTime: '10:00 AM',
    reason: '',
  });

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    age: user?.patientProfile?.age || '',
    gender: user?.patientProfile?.gender || 'Male',
    bloodGroup: user?.patientProfile?.bloodGroup || 'Unknown',
    address: user?.patientProfile?.address || '',
    emergencyContact: user?.patientProfile?.emergencyContact || '',
  });

  useEffect(() => {
    if (activeTab === 'overview') {
      api.get('/dashboard/overview').then((res) => setOverview(res.data));
    }
    if (activeTab === 'book' || activeTab === 'doctors') {
      Promise.all([api.get('/doctors'), api.get('/departments')]).then(([docRes, deptRes]) => {
        setDoctors(docRes.data);
        setDepartments(deptRes.data);
      });
    }
  }, [activeTab]);

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/appointments', bookForm);
      setFeedback({
        type: 'success',
        text: `Appointment booked! Ref: ${data.appointment.appointmentRef} (Status: Pending)`,
      });
      setBookForm({ ...bookForm, appointmentDate: '', reason: '' });
      setActiveTab('appointments');
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Booking failed.' });
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', profileForm);
      await refreshUser();
      setFeedback({ type: 'success', text: 'Your profile has been updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: 'Could not update profile.' });
    }
  };

  const stats = overview.stats || {};

  return (
    <DashboardLayout
      title="Patient Portal"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(t) => {
        setFeedback({ type: '', text: '' });
        setActiveTab(t);
      }}
    >
      {feedback.text && <div className={`alert alert-${feedback.type}`}>{feedback.text}</div>}

      {activeTab === 'overview' && (
        <div>
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Appointments</div>
                <div className="stat-value">{stats.totalAppointments ?? 0}</div>
              </div>
              <div className="stat-icon"><CalendarCheck size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Pending</div>
                <div className="stat-value">{stats.pendingAppointments ?? 0}</div>
              </div>
              <div className="stat-icon orange"><CalendarCheck size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Confirmed</div>
                <div className="stat-value">{stats.confirmedAppointments ?? 0}</div>
              </div>
              <div className="stat-icon green"><CalendarCheck size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Lab Reports / Invoices</div>
                <div className="stat-value">
                  {stats.labReports ?? 0} / {stats.invoices ?? 0}
                </div>
              </div>
              <div className="stat-icon"><FlaskConical size={22} /></div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">My Recent Appointments</span>
              <button
                type="button"
                className="btn btn-accent btn-sm"
                onClick={() => setActiveTab('book')}
              >
                Book New Appointment
              </button>
            </div>
            <div className="panel-body table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Doctor</th>
                    <th>Department</th>
                    <th>Date & Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(overview.recentAppointments || []).map((a) => (
                    <tr key={a._id}>
                      <td><strong>{a.appointmentRef}</strong></td>
                      <td>{a.doctor?.fullName}</td>
                      <td>{a.department?.name}</td>
                      <td>
                        {new Date(a.confirmedDate || a.appointmentDate).toLocaleDateString()} •{' '}
                        {a.confirmedTime || a.preferredTime}
                      </td>
                      <td><StatusBadge status={a.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'book' && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Book a New Appointment</span>
          </div>
          <div className="panel-body">
            <form onSubmit={handleBookAppointment}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Department *</label>
                  <select
                    className="form-control"
                    required
                    value={bookForm.department}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, department: e.target.value, doctor: '' })
                    }
                  >
                    <option value="">-- Select Department --</option>
                    {departments.map((d) => (
                      <option key={d._id} value={d._id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Doctor *</label>
                  <select
                    className="form-control"
                    required
                    value={bookForm.doctor}
                    onChange={(e) => setBookForm({ ...bookForm, doctor: e.target.value })}
                  >
                    <option value="">-- Select Doctor --</option>
                    {doctors
                      .filter((d) => !bookForm.department || d.department?._id === bookForm.department)
                      .map((d) => (
                        <option key={d._id} value={d._id}>
                          {d.fullName} ({d.specialization}) - PKR {d.consultationFee}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Appointment Date *</label>
                  <input
                    type="date"
                    min={todayISO}
                    className="form-control"
                    required
                    value={bookForm.appointmentDate}
                    onChange={(e) => setBookForm({ ...bookForm, appointmentDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Preferred Time *</label>
                  <select
                    className="form-control"
                    value={bookForm.preferredTime}
                    onChange={(e) => setBookForm({ ...bookForm, preferredTime: e.target.value })}
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:30 AM">11:30 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                    <option value="06:00 PM">06:00 PM</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Reason for Visit *</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  value={bookForm.reason}
                  onChange={(e) => setBookForm({ ...bookForm, reason: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-accent">
                Submit Appointment Request
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'appointments' && <AppointmentsManager />}

      {activeTab === 'doctors' && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Hospital Doctors Directory</span>
          </div>
          <div className="panel-body table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Department</th>
                  <th>Qualification</th>
                  <th>Availability</th>
                  <th>Fee</th>
                  <th>Book</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d) => (
                  <tr key={d._id}>
                    <td>
                      <strong>{d.fullName}</strong>
                      <br />
                      <small>{d.specialization}</small>
                    </td>
                    <td>{d.department?.name}</td>
                    <td>{d.qualification}</td>
                    <td>
                      {d.availability?.days?.join(', ')} ({d.availability?.startTime} -{' '}
                      {d.availability?.endTime})
                    </td>
                    <td>PKR {d.consultationFee}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setBookForm({
                            ...bookForm,
                            department: d.department?._id || '',
                            doctor: d._id,
                          });
                          setActiveTab('book');
                        }}
                      >
                        Book
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'lab' && <LaboratoryManager />}
      {activeTab === 'billing' && <BillingManager />}

      {activeTab === 'profile' && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">My Patient Profile</span>
          </div>
          <div className="panel-body">
            <form onSubmit={handleProfileUpdate}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Age</label>
                  <input
                    type="number"
                    className="form-control"
                    value={profileForm.age}
                    onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select
                    className="form-control"
                    value={profileForm.gender}
                    onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Blood Group</label>
                  <select
                    className="form-control"
                    value={profileForm.bloodGroup}
                    onChange={(e) => setProfileForm({ ...profileForm, bloodGroup: e.target.value })}
                  >
                    {['Unknown', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Emergency Contact</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.emergencyContact}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, emergencyContact: e.target.value })
                    }
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                Update Profile
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'notifications' && <NotificationsPanel />}
    </DashboardLayout>
  );
};

export default PatientDashboard;
