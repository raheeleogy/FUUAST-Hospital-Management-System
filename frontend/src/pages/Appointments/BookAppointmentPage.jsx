import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, Search } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import FloatingContacts from '../../components/layout/FloatingContacts';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const BookAppointmentPage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [paymentInstructions, setPaymentInstructions] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Easypaisa');
  const [transactionId, setTransactionId] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);

  const [trackRef, setTrackRef] = useState('');
  const [trackEmail, setTrackEmail] = useState('');
  const [trackedAppointment, setTrackedAppointment] = useState(null);
  const [trackError, setTrackError] = useState('');

  const todayISO = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    patientName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    gender: user?.patientProfile?.gender || 'Male',
    age: user?.patientProfile?.age || '',
    department: searchParams.get('department') || '',
    doctor: searchParams.get('doctor') || '',
    appointmentDate: '',
    preferredTime: '10:00 AM',
    reason: '',
  });

  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [deptRes, docRes, paymentRes] = await Promise.all([
          api.get('/departments'),
          api.get('/doctors'),
          api.get('/appointments/payment-instructions'),
        ]);
        setDepartments(deptRes.data);
        setDoctors(docRes.data);
        setPaymentInstructions(paymentRes.data);
        if (paymentRes.data?.enabledMethods?.length) {
          setPaymentMethod(paymentRes.data.enabledMethods[0]);
        }
      } catch (err) {
        setError('Could not load departments and doctors from server.');
      }
    };
    loadDropdowns();
  }, []);

  const filteredDoctors = form.department
    ? doctors.filter((d) => d.department?._id === form.department)
    : doctors;

  const selectedDoctor = doctors.find((doctor) => doctor._id === form.doctor);
  const paymentAccountConfigured = paymentMethod === 'Easypaisa'
    ? Boolean(paymentInstructions?.easypaisa?.accountNumber)
    : paymentMethod === 'JazzCash'
    ? Boolean(paymentInstructions?.jazzcash?.accountNumber)
    : Boolean(paymentInstructions?.bank?.accountNumber || paymentInstructions?.bank?.iban);

  const readReceiptAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read the payment receipt.'));
      reader.readAsDataURL(file);
    });

  const handleReceiptChange = (file) => {
    setError('');
    if (!file) {
      setReceiptFile(null);
      return;
    }
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type)) {
      setError('Upload a JPG, PNG, WEBP or PDF payment receipt.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Payment receipt must be 2 MB or smaller.');
      return;
    }
    setReceiptFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setConfirmation(null);

    if (form.appointmentDate < todayISO) {
      setError('Appointment date cannot be in the past.');
      return;
    }
    if (!selectedDoctor) {
      setError('Please select a doctor.');
      return;
    }
    if (!transactionId.trim() || !receiptFile) {
      setError('Enter your payment transaction ID and upload the payment receipt.');
      return;
    }
    if (!paymentAccountConfigured) {
      setError('The selected hospital payment account has not been configured yet. Please contact the hospital.');
      return;
    }

    setSubmitting(true);
    try {
      const receiptData = await readReceiptAsDataUrl(receiptFile);
      const payload = {
        ...form,
        paymentMethod,
        transactionId: transactionId.trim(),
        receiptName: receiptFile.name,
        receiptMimeType: receiptFile.type,
        receiptData,
      };
      const { data } = await api.post('/appointments', payload);
      setConfirmation(data.appointment);
      setForm({
        ...form,
        appointmentDate: '',
        reason: '',
      });
      setTransactionId('');
      setReceiptFile(null);
      const receiptInput = document.getElementById('appointment-payment-receipt');
      if (receiptInput) receiptInput.value = '';
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit appointment request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    setTrackError('');
    setTrackedAppointment(null);
    try {
      const { data } = await api.get('/appointments/track', {
        params: { ref: trackRef, email: trackEmail },
      });
      setTrackedAppointment(data);
    } catch (err) {
      setTrackError(err.response?.data?.message || 'Appointment not found.');
    }
  };

  return (
    <div>
      <Navbar />
      <div className="page-banner">
        <div className="container">
          <h1>Book an Appointment</h1>
          <p>
            Submit your appointment request online. Our administration reviews and confirms via
            email.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="contact-grid">
            {/* Appointment Request Form */}
            <div className="contact-form-card" style={{ gridColumn: 'span 1' }}>
              <h2 style={{ fontSize: '1.35rem', marginBottom: 6 }}>Patient Appointment Form</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 20 }}>
                All requests start as <strong>Pending</strong> until confirmed by hospital staff.
              </p>

              {error && <div className="alert alert-error">{error}</div>}

              {confirmation && (
                <div className="alert alert-success">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <CheckCircle2 size={20} />
                    <strong>Appointment Request Submitted!</strong>
                  </div>
                  <p>
                    Reference ID: <strong>{confirmation.appointmentRef}</strong>
                  </p>
                  <p>
                    Status: <StatusBadge status={confirmation.status} />
                  </p>
                  <p><strong>Payment:</strong> Pending Verification</p>
                  <p style={{ marginTop: 6, fontSize: '0.84rem' }}>
                    Your payment receipt has been submitted. The hospital will verify it before approving your appointment. Save your reference ID.
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Patient Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={form.patientName}
                      onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                      placeholder="Full name"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="Email for confirmation"
                    />
                  </div>
                </div>

                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Phone Number *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+92 3XX XXXXXXX"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Gender *</label>
                    <select
                      className="form-control"
                      required
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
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
                      min="0"
                      max="150"
                      className="form-control"
                      required
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                      placeholder="Years"
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Department *</label>
                    <select
                      className="form-control"
                      required
                      value={form.department}
                      onChange={(e) =>
                        setForm({ ...form, department: e.target.value, doctor: '' })
                      }
                    >
                      <option value="">-- Select Department --</option>
                      {departments.map((d) => (
                        <option key={d._id} value={d._id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Select Doctor *</label>
                    <select
                      className="form-control"
                      required
                      value={form.doctor}
                      onChange={(e) => setForm({ ...form, doctor: e.target.value })}
                    >
                      <option value="">-- Select Doctor --</option>
                      {filteredDoctors.map((doc) => (
                        <option key={doc._id} value={doc._id}>
                          {doc.fullName} ({doc.specialization}) - PKR {doc.consultationFee}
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
                      value={form.appointmentDate}
                      onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Preferred Time *</label>
                    <select
                      className="form-control"
                      required
                      value={form.preferredTime}
                      onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                    >
                      <option value="09:00 AM">09:00 AM</option>
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="11:00 AM">11:00 AM</option>
                      <option value="12:00 PM">12:00 PM</option>
                      <option value="02:00 PM">02:00 PM</option>
                      <option value="03:30 PM">03:30 PM</option>
                      <option value="05:00 PM">05:00 PM</option>
                      <option value="07:00 PM">07:00 PM</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Reason for Appointment *</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    required
                    value={form.reason}
                    onChange={(e) => setForm({ ...form, reason: e.target.value })}
                    placeholder="Briefly describe symptoms or consultation purpose..."
                  />
                </div>

                <div className="panel" style={{ marginTop: 20, border: '1px solid var(--border-color)' }}>
                  <div className="panel-header">
                    <strong>Consultation Fee & Manual Payment</strong>
                    <strong style={{ color: 'var(--primary-blue)' }}>
                      PKR {Number(selectedDoctor?.consultationFee || 0).toLocaleString('en-PK')}
                    </strong>
                  </div>
                  <div className="panel-body">
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 14 }}>
                      Transfer the exact consultation fee using one of the accounts below. Your appointment will remain pending until the payment is verified by hospital staff.
                    </p>
                    <div className="form-group">
                      <label className="form-label">Payment Method *</label>
                      <select className="form-control" required value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                        {(paymentInstructions?.enabledMethods || ['Easypaisa', 'Bank Transfer']).map((method) => (
                          <option key={method} value={method}>{method}</option>
                        ))}
                      </select>
                    </div>
                    {paymentInstructions && (
                      <div style={{ background: 'var(--bg-page)', border: '1px solid var(--border-color)', borderRadius: 8, padding: 14, marginBottom: 14 }}>
                        <strong>{paymentMethod} Account Details</strong>
                        {paymentMethod === 'Easypaisa' && (
                          <>
                            <p>Account title: {paymentInstructions.easypaisa?.accountTitle || paymentInstructions.accountName}</p>
                            <p>Account holder: {paymentInstructions.easypaisa?.accountHolderName || 'Not provided'}</p>
                            <p>Account number: {paymentInstructions.easypaisa?.accountNumber || 'Not configured yet'}</p>
                          </>
                        )}
                        {paymentMethod === 'JazzCash' && (
                          <>
                            <p>Account title: {paymentInstructions.jazzcash?.accountTitle || paymentInstructions.accountName}</p>
                            <p>Account number: {paymentInstructions.jazzcash?.accountNumber || 'Not configured yet'}</p>
                          </>
                        )}
                        {paymentMethod === 'Bank Transfer' && (
                          <>
                            <p>Bank: {paymentInstructions.bank?.bankName || 'Not configured yet'}</p>
                            <p>Account title: {paymentInstructions.bank?.accountTitle || 'Not configured yet'}</p>
                            <p>Account holder: {paymentInstructions.bank?.accountHolderName || 'Not provided'}</p>
                            <p>Account number: {paymentInstructions.bank?.accountNumber || 'Not configured yet'}</p>
                            {paymentInstructions.bank?.iban && <p>IBAN: {paymentInstructions.bank.iban}</p>}
                          </>
                        )}
                      </div>
                    )}
                    <div className="form-group">
                      <label className="form-label">Transaction ID / Reference Number *</label>
                      <input className="form-control" required value={transactionId} onChange={(e) => setTransactionId(e.target.value)} placeholder="Enter the transaction ID from your payment receipt" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Upload Payment Receipt * (JPG, PNG, WEBP or PDF; max 2 MB)</label>
                      <input id="appointment-payment-receipt" className="form-control" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf" required onChange={(e) => handleReceiptChange(e.target.files?.[0])} />
                      {receiptFile && <small style={{ color: 'var(--text-muted)' }}>Selected: {receiptFile.name}</small>}
                    </div>
                  </div>
                </div>

                <button type="submit" className="btn btn-accent" disabled={submitting}>
                  <CalendarCheck size={18} />
                  {submitting ? 'Submitting...' : 'Submit Appointment & Payment Details'}
                </button>
              </form>
            </div>

            {/* Track Existing Appointment */}
            <div>
              <div className="contact-info-card">
                <h3 style={{ marginBottom: 8 }}>Track Appointment Status</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 16 }}>
                  Enter your appointment reference ID (e.g. <code>APT-2026-0001</code>) and email
                  to check approval status.
                </p>

                {trackError && <div className="alert alert-error">{trackError}</div>}

                <form onSubmit={handleTrackSubmit}>
                  <div className="form-group">
                    <label className="form-label">Reference ID *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={trackRef}
                      onChange={(e) => setTrackRef(e.target.value)}
                      placeholder="APT-2026-0001"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Patient Email *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={trackEmail}
                      onChange={(e) => setTrackEmail(e.target.value)}
                      placeholder="Email used when booking"
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm">
                    <Search size={16} /> Check Status
                  </button>
                </form>

                {trackedAppointment && (
                  <div
                    style={{
                      marginTop: 20,
                      padding: 16,
                      background: 'var(--bg-page)',
                      borderRadius: 8,
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <strong>{trackedAppointment.appointmentRef}</strong>
                      <StatusBadge status={trackedAppointment.status} />
                    </div>
                    <p style={{ fontSize: '0.88rem' }}>
                      <strong>Patient:</strong> {trackedAppointment.patientName}
                    </p>
                    <p style={{ fontSize: '0.88rem' }}>
                      <strong>Doctor:</strong> {trackedAppointment.doctor?.fullName}
                    </p>
                    <p style={{ fontSize: '0.88rem' }}>
                      <strong>Department:</strong> {trackedAppointment.department?.name}
                    </p>
                    {trackedAppointment.paymentRequired && (
                      <p style={{ fontSize: '0.88rem' }}>
                        <strong>Payment:</strong> {trackedAppointment.payment?.status || 'Pending Verification'}
                      </p>
                    )}
                    <p style={{ fontSize: '0.88rem' }}>
                      <strong>Date:</strong>{' '}
                      {new Date(
                        trackedAppointment.confirmedDate || trackedAppointment.appointmentDate
                      ).toLocaleDateString()}
                    </p>
                    <p style={{ fontSize: '0.88rem' }}>
                      <strong>Time:</strong>{' '}
                      {trackedAppointment.confirmedTime || trackedAppointment.preferredTime}
                    </p>
                    {trackedAppointment.remarks && (
                      <p style={{ fontSize: '0.88rem', marginTop: 6 }}>
                        <strong>Remarks:</strong> {trackedAppointment.remarks}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingContacts />
    </div>
  );
};

export default BookAppointmentPage;
