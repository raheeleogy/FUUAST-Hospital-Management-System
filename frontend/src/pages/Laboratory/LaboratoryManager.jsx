import React, { useEffect, useState } from 'react';
import { FlaskConical, Plus, ClipboardCheck } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';

const LaboratoryManager = () => {
  const { user } = useAuth();
  const [subTab, setSubTab] = useState('requests');
  const [tests, setTests] = useState([]);
  const [requests, setRequests] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [reqForm, setReqForm] = useState({ patient: '', doctor: '', test: '', technicianNotes: '' });

  const [showTestModal, setShowTestModal] = useState(false);
  const [testForm, setTestForm] = useState({
    testName: '',
    category: 'Hematology',
    sampleType: 'Blood',
    normalRange: '',
    price: 500,
  });

  const [resultModal, setResultModal] = useState(null);
  const [resultForm, setResultForm] = useState({
    status: 'Completed',
    resultSummary: '',
    resultDetails: '',
    technicianNotes: '',
  });

  const isPatient = user?.role === 'Patient';
  const canManage = ['Admin', 'Receptionist', 'Doctor'].includes(user?.role);

  const loadLabData = async () => {
    try {
      const [testsRes, reqRes] = await Promise.all([
        api.get('/lab/tests'),
        api.get('/lab/requests'),
      ]);
      setTests(testsRes.data);
      setRequests(reqRes.data);

      if (canManage) {
        const [patRes, docRes] = await Promise.all([api.get('/patients'), api.get('/doctors')]);
        setPatients(patRes.data);
        setDoctors(docRes.data);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to load laboratory data.' });
    }
  };

  useEffect(() => {
    loadLabData();
  }, []);

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    try {
      await api.post('/lab/requests', reqForm);
      setFeedback({ type: 'success', text: 'Lab test request registered.' });
      setShowRequestModal(false);
      loadLabData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Error creating request.' });
    }
  };

  const handleCreateTest = async (e) => {
    e.preventDefault();
    try {
      await api.post('/lab/tests', testForm);
      setFeedback({ type: 'success', text: 'Laboratory test added to catalog.' });
      setShowTestModal(false);
      loadLabData();
    } catch (err) {
      setFeedback({ type: 'error', text: 'Could not add laboratory test.' });
    }
  };

  const handleSaveResult = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/lab/requests/${resultModal._id}`, resultForm);
      setFeedback({ type: 'success', text: 'Lab result and status updated.' });
      setResultModal(null);
      loadLabData();
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to update lab result.' });
    }
  };

  return (
    <div>
      {feedback.text && <div className={`alert alert-${feedback.type}`}>{feedback.text}</div>}

      <div className="toolbar">
        <div className="toolbar-filters">
          <button
            type="button"
            className={`btn btn-sm ${subTab === 'requests' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setSubTab('requests')}
          >
            <FlaskConical size={15} /> {isPatient ? 'My Lab Reports' : 'Lab Test Requests'}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${subTab === 'catalog' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setSubTab('catalog')}
          >
            Lab Test Catalog
          </button>
        </div>

        {canManage && (
          <div className="toolbar-filters">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setShowTestModal(true)}
            >
              <Plus size={15} /> Add Lab Test
            </button>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() => setShowRequestModal(true)}
            >
              <Plus size={15} /> Assign Test Request
            </button>
          </div>
        )}
      </div>

      {subTab === 'requests' && (
        <div className="panel">
          <div className="panel-body table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Patient</th>
                  <th>Test Name</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Results</th>
                  {canManage && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r._id}>
                    <td><strong>{r.requestId}</strong></td>
                    <td>{r.patientName}</td>
                    <td>
                      <div>{r.testName}</div>
                      <small style={{ color: 'var(--text-muted)' }}>
                        Ref: {r.test?.normalRange || 'N/A'}
                      </small>
                    </td>
                    <td>{new Date(r.testDate).toLocaleDateString()}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>
                      {r.resultSummary ? (
                        <div>
                          <strong>{r.resultSummary}</strong>
                          <br />
                          <small>{r.resultDetails}</small>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>Pending result</span>
                      )}
                    </td>
                    {canManage && (
                      <td>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setResultModal(r);
                            setResultForm({
                              status: r.status === 'Requested' ? 'Completed' : r.status,
                              resultSummary: r.resultSummary || '',
                              resultDetails: r.resultDetails || '',
                              technicianNotes: r.technicianNotes || '',
                            });
                          }}
                        >
                          <ClipboardCheck size={14} /> Update Result
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'catalog' && (
        <div className="panel">
          <div className="panel-body table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Test Name</th>
                  <th>Category</th>
                  <th>Sample</th>
                  <th>Normal Range</th>
                  <th>Fee (PKR)</th>
                </tr>
              </thead>
              <tbody>
                {tests.map((t) => (
                  <tr key={t._id}>
                    <td><strong>{t.testCode}</strong></td>
                    <td>{t.testName}</td>
                    <td>{t.category}</td>
                    <td>{t.sampleType}</td>
                    <td>{t.normalRange || '—'}</td>
                    <td>PKR {t.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Assign Test Modal */}
      {showRequestModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Register Laboratory Test Request</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowRequestModal(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateRequest}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Select Patient *</label>
                  <select
                    className="form-control"
                    required
                    value={reqForm.patient}
                    onChange={(e) => setReqForm({ ...reqForm, patient: e.target.value })}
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
                    <label className="form-label">Laboratory Test *</label>
                    <select
                      className="form-control"
                      required
                      value={reqForm.test}
                      onChange={(e) => setReqForm({ ...reqForm, test: e.target.value })}
                    >
                      <option value="">-- Select Test --</option>
                      {tests.map((t) => (
                        <option key={t._id} value={t._id}>
                          {t.testName} (PKR {t.price})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Referring Doctor</label>
                    <select
                      className="form-control"
                      value={reqForm.doctor}
                      onChange={(e) => setReqForm({ ...reqForm, doctor: e.target.value })}
                    >
                      <option value="">-- Optional --</option>
                      {doctors.map((d) => (
                        <option key={d._id} value={d._id}>
                          {d.fullName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <input
                    type="text"
                    className="form-control"
                    value={reqForm.technicianNotes}
                    onChange={(e) => setReqForm({ ...reqForm, technicianNotes: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowRequestModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent">
                  Register Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Test Catalog Modal */}
      {showTestModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Add Laboratory Test</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowTestModal(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateTest}>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Test Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={testForm.testName}
                      onChange={(e) => setTestForm({ ...testForm, testName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                      className="form-control"
                      value={testForm.category}
                      onChange={(e) => setTestForm({ ...testForm, category: e.target.value })}
                    >
                      <option value="Hematology">Hematology</option>
                      <option value="Biochemistry">Biochemistry</option>
                      <option value="Microbiology">Microbiology</option>
                      <option value="Pathology">Pathology</option>
                      <option value="Radiology">Radiology</option>
                      <option value="Urinalysis">Urinalysis</option>
                    </select>
                  </div>
                </div>
                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Sample Type</label>
                    <input
                      type="text"
                      className="form-control"
                      value={testForm.sampleType}
                      onChange={(e) => setTestForm({ ...testForm, sampleType: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price (PKR)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={testForm.price}
                      onChange={(e) => setTestForm({ ...testForm, price: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Normal Range</label>
                    <input
                      type="text"
                      className="form-control"
                      value={testForm.normalRange}
                      onChange={(e) => setTestForm({ ...testForm, normalRange: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowTestModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Test
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload/Update Result Modal */}
      {resultModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Record Test Result ({resultModal.requestId})</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setResultModal(null)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleSaveResult}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-control"
                    value={resultForm.status}
                    onChange={(e) => setResultForm({ ...resultForm, status: e.target.value })}
                  >
                    <option value="Requested">Requested</option>
                    <option value="Sample Collected">Sample Collected</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Result Summary</label>
                  <input
                    type="text"
                    className="form-control"
                    value={resultForm.resultSummary}
                    onChange={(e) =>
                      setResultForm({ ...resultForm, resultSummary: e.target.value })
                    }
                    placeholder="e.g. Normal / Elevated Glucose"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Detailed Readings</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={resultForm.resultDetails}
                    onChange={(e) =>
                      setResultForm({ ...resultForm, resultDetails: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setResultModal(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent">
                  Save Lab Result
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LaboratoryManager;
