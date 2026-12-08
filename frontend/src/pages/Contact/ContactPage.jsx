import React, { useState } from 'react';
import { MapPin, Phone, Mail, Globe, Clock, Send } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import FloatingContacts from '../../components/layout/FloatingContacts';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const ContactPage = () => {
  const { hospitalSettings } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });
    try {
      const { data } = await api.post('/contact', form);
      setStatus({ type: 'success', text: data.message });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (error) {
      setStatus({
        type: 'error',
        text: error.response?.data?.message || 'Failed to submit inquiry.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="page-banner">
        <div className="container">
          <h1>Contact Us</h1>
          <p>We are available to assist with appointments, medical queries, and patient support.</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-info-card">
              <h3>{hospitalSettings.name}</h3>
              <div className="contact-info-list">
                <div className="contact-info-row">
                  <div className="contact-icon-circle"><MapPin size={18} /></div>
                  <div>
                    <strong>Address</strong>
                    <p>{hospitalSettings.address}</p>
                  </div>
                </div>
                <div className="contact-info-row">
                  <div className="contact-icon-circle"><Phone size={18} /></div>
                  <div>
                    <strong>Phone</strong>
                    <p><a href={`tel:${hospitalSettings.phone}`}>{hospitalSettings.phone}</a></p>
                  </div>
                </div>
                <div className="contact-info-row">
                  <div className="contact-icon-circle"><Mail size={18} /></div>
                  <div>
                    <strong>Email</strong>
                    <p><a href={`mailto:${hospitalSettings.email}`}>{hospitalSettings.email}</a></p>
                  </div>
                </div>
                <div className="contact-info-row">
                  <div className="contact-icon-circle"><Globe size={18} /></div>
                  <div>
                    <strong>Website</strong>
                    <p>{hospitalSettings.website}</p>
                  </div>
                </div>
                <div className="contact-info-row">
                  <div className="contact-icon-circle"><Clock size={18} /></div>
                  <div>
                    <strong>Working Hours</strong>
                    <p>{hospitalSettings.workingHours}</p>
                  </div>
                </div>
              </div>
              <iframe
                title="Hospital Map"
                src={hospitalSettings.mapEmbedUrl}
                className="map-frame"
                loading="lazy"
              />
            </div>

            <div className="contact-form-card">
              <h3 style={{ marginBottom: 14 }}>Send a Message</h3>
              {status.text && <div className={`alert alert-${status.type}`}>{status.text}</div>}
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-grid-2">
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
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Message *</label>
                  <textarea
                    className="form-control"
                    rows="5"
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  <Send size={16} /> {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingContacts />
    </div>
  );
};

export default ContactPage;
