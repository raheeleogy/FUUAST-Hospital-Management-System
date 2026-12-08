import React, { useEffect, useState } from 'react';
import { Printer, BarChart3 } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ReportsPanel = () => {
  const { hospitalSettings } = useAuth();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const { data } = await api.get('/reports');
        setReport(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);

  if (loading) return <p>Generating reports from database...</p>;
  if (!report) return <div className="alert alert-error">Could not load reports.</div>;

  return (
    <div>
      <div className="toolbar no-print">
        <h3>
          <BarChart3 size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
          Hospital & Inventory Reports
        </h3>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
          <Printer size={15} /> Print Complete Report
        </button>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <strong>{hospitalSettings.name} — Official Summary Report</strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Generated: {new Date(report.generatedAt).toLocaleString()}
            </div>
          </div>
        </div>

        <div className="panel-body">
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Appointments</div>
                <div className="stat-value">{report.appointmentSummary.total}</div>
                <small>
                  Confirmed: {report.appointmentSummary.confirmed} | Pending:{' '}
                  {report.appointmentSummary.pending}
                </small>
              </div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Registered Patients</div>
                <div className="stat-value">{report.totalPatients}</div>
              </div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Inventory Items / Units</div>
                <div className="stat-value">
                  {report.inventoryTotalItems} / {report.inventoryTotalUnits}
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Billed / Collected</div>
                <div className="stat-value" style={{ fontSize: '1.25rem' }}>
                  PKR {report.billingSummary.totalBilled} / {report.billingSummary.totalCollected}
                </div>
              </div>
            </div>
          </div>

          <h4 style={{ margin: '18px 0 10px' }}>Doctor Appointment Workload</h4>
          <table className="data-table" style={{ marginBottom: 24 }}>
            <thead>
              <tr>
                <th>Doctor ID</th>
                <th>Doctor Name</th>
                <th>Department</th>
                <th>Total Appointments</th>
              </tr>
            </thead>
            <tbody>
              {report.doctorAppointmentCounts.map((d) => (
                <tr key={d.doctorId}>
                  <td>{d.doctorId}</td>
                  <td>{d.fullName}</td>
                  <td>{d.department}</td>
                  <td><strong>{d.totalAppointments}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>

          <h4 style={{ margin: '18px 0 10px' }}>Low Stock Medicines & Supplies</h4>
          {report.lowStockMedicines.length === 0 ? (
            <p style={{ color: 'var(--accent-green)' }}>All stock levels are healthy.</p>
          ) : (
            <table className="data-table" style={{ marginBottom: 24 }}>
              <thead>
                <tr>
                  <th>Item ID</th>
                  <th>Item Name</th>
                  <th>Current Stock</th>
                  <th>Reorder Level</th>
                </tr>
              </thead>
              <tbody>
                {report.lowStockMedicines.map((item) => (
                  <tr key={item._id}>
                    <td>{item.itemId}</td>
                    <td>{item.itemName}</td>
                    <td>{item.quantity} {item.unit}</td>
                    <td>{item.reorderLevel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <h4 style={{ margin: '18px 0 10px' }}>Expired Medicines & Supplies</h4>
          {report.expiredMedicines.length === 0 ? (
            <p style={{ color: 'var(--accent-green)' }}>No expired inventory items.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item ID</th>
                  <th>Item Name</th>
                  <th>Batch</th>
                  <th>Expiry Date</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody>
                {report.expiredMedicines.map((item) => (
                  <tr key={item._id}>
                    <td>{item.itemId}</td>
                    <td>{item.itemName}</td>
                    <td>{item.batchNumber}</td>
                    <td>{new Date(item.expiryDate).toLocaleDateString()}</td>
                    <td>{item.quantity} {item.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportsPanel;
