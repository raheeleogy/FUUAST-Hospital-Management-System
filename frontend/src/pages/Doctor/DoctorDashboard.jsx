import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  FlaskConical,
  UserCircle,
  Bell,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import PatientsManager from '../../components/common/PatientsManager';
import NotificationsPanel from '../../components/common/NotificationsPanel';
import AppointmentsManager from '../Appointments/AppointmentsManager';
import LaboratoryManager from '../Laboratory/LaboratoryManager';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const navItems = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'appointments', label: 'My Appointments', icon: CalendarCheck },
  { id: 'patients', label: 'My Patients', icon: Users },
  { id: 'laboratory', label: 'Laboratory Requests', icon: FlaskConical },
  { id: 'profile', label: 'Update Profile', icon: UserCircle },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

const DoctorDashboard = () => {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState({ stats: {}, upcomingAppointments: [] });
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    bio: user?.doctorProfile?.bio || '',
    availabilityStatus: user?.doctorProfile?.availability?.status || 'Available',
    startTime: user?.doctorProfile?.availability?.startTime || '09:00',
    endTime: user?.doctorProfile?.availability?.endTime || '17:00',
  });

  useEffect(() => {
    if (activeTab === 'overview') {
      api.get('/dashboard/overview').then((res) => setOverview(res.data));
    }
  }, [activeTab]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', {
        name: profileForm.name,
        phone: profileForm.phone,
        bio: profileForm.bio,
        availability: {
          status: profileForm.availabilityStatus,
          startTime: profileForm.startTime,
          endTime: profileForm.endTime,
        },
      });
      await refreshUser();
      setFeedback({ type: 'success', text: 'Doctor profile and availability updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to update profile.' });
    }
  };

  const stats = overview.stats || {};

  return (
    <DashboardLayout
      title="Doctor Portal"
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
                <div className="stat-label">My Appointments</div>
                <div className="stat-value">{stats.totalAppointments ?? 0}</div>
              </div>
              <div className="stat-icon"><CalendarCheck size={22} /></div>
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
                <div className="stat-label">Completed</div>
                <div className="stat-value">{stats.completedAppointments ?? 0}</div>
              </div>
              <div className="stat-icon"><CalendarCheck size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Assigned Patients</div>
                <div className="stat-value">{stats.assignedPatients ?? 0}</div>
              </div>
              <div className="stat-icon green"><Users size={22} /></div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">My Appointment Schedule</span>
            </div>
            <div className="panel-body table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ref</th>
                    <th>Patient</th>
                    <th>Date & Time</th>
                    <th>Reason</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(overview.upcomingAppointments || []).map((a) => (
                    <tr key={a._id}>
                      <td><strong>{a.appointmentRef}</strong></td>
                      <td>{a.patientName} ({a.age}y, {a.gender})</td>
                      <td>
                        {new Date(a.confirmedDate || a.appointmentDate).toLocaleDateString()} •{' '}
                        {a.confirmedTime || a.preferredTime}
                      </td>
                      <td>{a.reason}</td>
                      <td><StatusBadge status={a.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'appointments' && <AppointmentsManager />}
      {activeTab === 'patients' && <PatientsManager readOnly />}
      {activeTab === 'laboratory' && <LaboratoryManager />}

      {activeTab === 'profile' && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Update Doctor Profile & Availability</span>
          </div>
          <div className="panel-body">
            <form onSubmit={handleProfileSave}>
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
                  <label className="form-label">Availability Status</label>
                  <select
                    className="form-control"
                    value={profileForm.availabilityStatus}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, availabilityStatus: e.target.value })
                    }
                  >
                    <option value="Available">Available</option>
                    <option value="Busy">Busy</option>
                    <option value="On Leave">On Leave</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Start Time</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.startTime}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, startTime: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">End Time</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.endTime}
                    onChange={(e) => setProfileForm({ ...profileForm, endTime: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Bio / Clinical Focus</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'notifications' && <NotificationsPanel />}
    </DashboardLayout>
  );
};

export default DoctorDashboard;
