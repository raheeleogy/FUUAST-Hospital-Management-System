import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  FlaskConical,
  Receipt,
  Bell,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import PatientsManager from '../../components/common/PatientsManager';
import NotificationsPanel from '../../components/common/NotificationsPanel';
import AppointmentsManager from '../Appointments/AppointmentsManager';
import LaboratoryManager from '../Laboratory/LaboratoryManager';
import BillingManager from '../Billing/BillingManager';
import api from '../../services/api';

const navItems = [
  { id: 'overview', label: 'Reception Overview', icon: LayoutDashboard },
  { id: 'appointments', label: 'Appointments Desk', icon: CalendarCheck },
  { id: 'patients', label: 'Patient Registration', icon: Users },
  { id: 'laboratory', label: 'Lab Requests', icon: FlaskConical },
  { id: 'billing', label: 'Billing & Payments', icon: Receipt },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

const ReceptionistDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState({ stats: {}, recentAppointments: [] });

  useEffect(() => {
    if (activeTab === 'overview') {
      api.get('/dashboard/overview').then((res) => setOverview(res.data));
    }
  }, [activeTab]);

  const stats = overview.stats || {};

  return (
    <DashboardLayout
      title="Receptionist & Staff Portal"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'overview' && (
        <div>
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Registered Patients</div>
                <div className="stat-value">{stats.totalPatients ?? 0}</div>
              </div>
              <div className="stat-icon"><Users size={22} /></div>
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
                <div className="stat-label">Pending Requests</div>
                <div className="stat-value">{stats.pendingAppointments ?? 0}</div>
              </div>
              <div className="stat-icon orange"><CalendarCheck size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Unpaid / Partial Bills</div>
                <div className="stat-value">{stats.unpaidInvoices ?? 0}</div>
              </div>
              <div className="stat-icon red"><Receipt size={22} /></div>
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
                Review Requests
              </button>
            </div>
            <div className="panel-body table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Patient</th>
                    <th>Doctor</th>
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
      {activeTab === 'patients' && <PatientsManager />}
      {activeTab === 'laboratory' && <LaboratoryManager />}
      {activeTab === 'billing' && <BillingManager />}
      {activeTab === 'notifications' && <NotificationsPanel />}
    </DashboardLayout>
  );
};

export default ReceptionistDashboard;
