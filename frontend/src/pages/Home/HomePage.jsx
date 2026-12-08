import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  Ambulance,
  FlaskConical,
  Pill,
  HeartPulse,
  Users,
  CalendarCheck,
  Boxes,
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  ArrowRight,
  ShieldCheck,
  Send,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { teamData } from '../../config/teamData';
import api from '../../services/api';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import FloatingContacts from '../../components/layout/FloatingContacts';

const iconMap = {
  Stethoscope,
  Ambulance,
  FlaskConical,
  Pill,
  HeartPulse,
  Users,
  CalendarCheck,
  Boxes,
};

const HomePage = () => {
  const { hospitalSettings } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [contactStatus, setContactStatus] = useState({ type: '', text: '' });
  const [sendingContact, setSendingContact] = useState(false);

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const [deptRes, docRes] = await Promise.all([
          api.get('/departments'),
          api.get('/doctors'),
        ]);
        setDepartments(Array.isArray(deptRes.data) ? deptRes.data : []);
        setDoctors(Array.isArray(docRes.data) ? docRes.data : []);
      } catch (error) {
        // Silently ignore if backend is not yet running
      }
    };
    fetchPublicData();
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSendingContact(true);
    setContactStatus({ type: '', text: '' });
    try {
      const { data } = await api.post('/contact', contactForm);
      setContactStatus({ type: 'success', text: data.message });
      setContactForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (error) {
      setContactStatus({
        type: 'error',
        text: error.response?.data?.message || 'Could not send message. Please try again.',
      });
    } finally {
      setSendingContact(false);
    }
  };

  return (
    <div>
      <Navbar />

      {/* B. HERO SECTION */}
      <section
        className="hero-section"
        style={{ backgroundImage: `url(${hospitalSettings.hero.backgroundImage})` }}
      >
        <div className="hero-overlay" />
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">
              <ShieldCheck size={16} />
              <span>{hospitalSettings.hero.badge}</span>
            </div>
            <h1 className="hero-title">{hospitalSettings.hero.headline}</h1>
            <p className="hero-subtitle">{hospitalSettings.hero.subtext}</p>
            <div className="hero-buttons">
              <Link to="/book-appointment" className="btn btn-accent">
                Book an Appointment <ArrowRight size={18} />
              </Link>
              <Link to="/services" className="btn btn-outline-white">
                Explore Our Services
              </Link>
            </div>
          </div>

          <div className="hero-stats-strip">
            <div className="hero-stat-box">
              <strong>24/7 Care</strong>
              <span>Emergency & Acute Triage</span>
            </div>
            <div className="hero-stat-box">
              <strong>{departments.length || 9}+ Departments</strong>
              <span>Specialized Medical Units</span>
            </div>
            <div className="hero-stat-box">
              <strong>{doctors.length || 6}+ Specialists</strong>
              <span>Verified Medical Doctors</span>
            </div>
            <div className="hero-stat-box">
              <strong>Live Inventory</strong>
              <span>Pharmacy & Stock Tracking</span>
            </div>
          </div>
        </div>
      </section>

      {/* C. ABOUT OUR HOSPITAL */}
      <section className="section section-light" id="about">
        <div className="container">
          <div className="about-grid">
            <div className="about-image-wrap">
              <ImageWithFallback
                src={hospitalSettings.about.image}
                alt={hospitalSettings.name}
                fallbackText={hospitalSettings.name}
              />
            </div>
            <div>
              <span className="section-tag">About Our Hospital</span>
              <h2 className="section-title">{hospitalSettings.about.title}</h2>
              <p style={{ marginBottom: 14 }}>{hospitalSettings.about.summary}</p>
              <div className="about-highlights">
                {hospitalSettings.about.highlights.map((item) => (
                  <div className="about-highlight-card" key={item.title}>
                    <h4>{item.title}</h4>
                    <p>{item.text}</p>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: '0.92rem', color: 'var(--primary-dark)', fontWeight: 600 }}>
                {hospitalSettings.about.commitment}
              </p>
              <div style={{ marginTop: 18 }}>
                <Link to="/about" className="btn btn-primary btn-sm">
                  Learn More About Us <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. HOSPITAL SERVICES */}
      <section className="section" id="services">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Our Services</span>
            <h2 className="section-title">Comprehensive Healthcare & Hospital Operations</h2>
            <p className="section-desc">
              Designed to deliver seamless clinical treatment, diagnostics, pharmacy care, and
              digital healthcare coordination.
            </p>
          </div>
          <div className="cards-grid-4">
            {hospitalSettings.services.map((service) => {
              const IconComponent = iconMap[service.icon] || Stethoscope;
              return (
                <div className="service-card" key={service.id}>
                  <div className="service-icon-box">
                    <IconComponent size={24} />
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. HOSPITAL DEPARTMENTS */}
      <section className="section section-tinted" id="departments">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Departments</span>
            <h2 className="section-title">Specialized Medical Departments</h2>
            <p className="section-desc">
              Managed directly from our Admin Dashboard with dedicated physicians and diagnostic
              capabilities.
            </p>
          </div>
          <div className="cards-grid-3">
            {departments.length > 0 ? (
              departments.map((dept) => (
                <div className="department-card" key={dept._id}>
                  <span className="department-code">{dept.code || 'DEPT'}</span>
                  <h3>{dept.name}</h3>
                  <p>{dept.description}</p>
                  {dept.headOfDepartment && (
                    <div className="department-hod">Head: {dept.headOfDepartment}</div>
                  )}
                </div>
              ))
            ) : (
              <div className="alert alert-info" style={{ gridColumn: '1 / -1' }}>
                Departments load automatically once the backend database is connected and seeded.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* OUR DOCTORS PREVIEW */}
      <section className="section section-light" id="doctors">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Medical Specialists</span>
            <h2 className="section-title">Our Experienced Doctors</h2>
            <p className="section-desc">
              Consult with qualified specialists committed to evidence-based care at{' '}
              {hospitalSettings.name}.
            </p>
          </div>
          <div className="cards-grid-3">
            {doctors.slice(0, 6).map((doc) => (
              <div className="doctor-card" key={doc._id}>
                <div className="doctor-photo-wrap">
                  <ImageWithFallback
                    src={doc.profilePicture}
                    alt={doc.fullName}
                    fallbackText={doc.fullName}
                  />
                </div>
                <div className="card-body">
                  <div className="card-subtitle-green">
                    {doc.department?.name || doc.specialization}
                  </div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: 4 }}>{doc.fullName}</h3>
                  <p className="card-meta">{doc.qualification}</p>
                  <p className="card-meta">
                    Experience: {doc.experience} yrs | Fee: PKR {doc.consultationFee}
                  </p>
                  <div style={{ marginTop: 12 }}>
                    <Link
                      to={`/book-appointment?doctor=${doc._id}&department=${doc.department?._id || ''}`}
                      className="btn btn-primary btn-sm"
                    >
                      Book Appointment
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Link to="/doctors" className="btn btn-outline">
              View All Doctors <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* F. HOSPITAL MANAGEMENT TEAM */}
      <section className="section" id="management-team">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Leadership</span>
            <h2 className="section-title">Hospital Management Team</h2>
            <p className="section-desc">
              Dedicated leadership driving clinical operations, medical inventory efficiency, and
              patient-centered administration.
            </p>
          </div>
          <div className="cards-grid-4">
            {teamData.map((member) => (
              <div className="team-card" key={member.id}>
                <div className="team-photo-wrap">
                  <ImageWithFallback
                    src={member.image}
                    alt={member.name}
                    fallbackText={member.name}
                  />
                </div>
                <div className="card-body">
                  <div className="card-subtitle-green">{member.designation}</div>
                  <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>{member.name}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {member.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* G. HOSPITAL FACILITIES */}
      <section className="section section-light" id="facilities">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Infrastructure</span>
            <h2 className="section-title">Hospital Facilities</h2>
            <p className="section-desc">
              Modern diagnostic, emergency, pharmacy, and patient care infrastructure built for
              safety and reliability.
            </p>
          </div>
          <div className="cards-grid-3">
            {hospitalSettings.facilities.map((facility) => (
              <div className="facility-card" key={facility.title}>
                <div className="facility-photo-wrap">
                  <ImageWithFallback
                    src={facility.image}
                    alt={facility.title}
                    fallbackText={facility.title}
                  />
                </div>
                <div className="card-body">
                  <h3 style={{ fontSize: '1.06rem', marginBottom: 6 }}>{facility.title}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    {facility.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* H. CONTACT SECTION */}
      <section className="section section-tinted" id="contact">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Get In Touch</span>
            <h2 className="section-title">Contact {hospitalSettings.name}</h2>
            <p className="section-desc">
              Reach out for appointments, emergency inquiries, or medical services support.
            </p>
          </div>
          <div className="contact-grid">
            <div className="contact-info-card">
              <h3>Hospital Information</h3>
              <div className="contact-info-list">
                <div className="contact-info-row">
                  <div className="contact-icon-circle">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <strong>Address</strong>
                    <p style={{ fontSize: '0.9rem' }}>{hospitalSettings.address}</p>
                  </div>
                </div>
                <div className="contact-info-row">
                  <div className="contact-icon-circle">
                    <Phone size={18} />
                  </div>
                  <div>
                    <strong>Phone</strong>
                    <p style={{ fontSize: '0.9rem' }}>
                      <a href={`tel:${hospitalSettings.phone}`}>{hospitalSettings.phone}</a>
                    </p>
                  </div>
                </div>
                <div className="contact-info-row">
                  <div className="contact-icon-circle">
                    <Mail size={18} />
                  </div>
                  <div>
                    <strong>Email</strong>
                    <p style={{ fontSize: '0.9rem' }}>
                      <a href={`mailto:${hospitalSettings.email}`}>{hospitalSettings.email}</a>
                    </p>
                  </div>
                </div>
                <div className="contact-info-row">
                  <div className="contact-icon-circle">
                    <Globe size={18} />
                  </div>
                  <div>
                    <strong>Website</strong>
                    <p style={{ fontSize: '0.9rem' }}>{hospitalSettings.website}</p>
                  </div>
                </div>
                <div className="contact-info-row">
                  <div className="contact-icon-circle">
                    <Clock size={18} />
                  </div>
                  <div>
                    <strong>Working Hours</strong>
                    <p style={{ fontSize: '0.9rem' }}>{hospitalSettings.workingHours}</p>
                  </div>
                </div>
              </div>
              <iframe
                title="Hospital Location Map"
                src={hospitalSettings.mapEmbedUrl}
                className="map-frame"
                loading="lazy"
              />
            </div>

            <div className="contact-form-card">
              <h3 style={{ marginBottom: 8 }}>Send Us a Message</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 18 }}>
                Have a question? Submit your message and our hospital administration will review it.
              </p>

              {contactStatus.text && (
                <div className={`alert alert-${contactStatus.type}`}>{contactStatus.text}</div>
              )}

              <form onSubmit={handleContactSubmit}>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder="Your full name"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input
                      type="text"
                      className="form-control"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      placeholder="+92 3XX XXXXXXX"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Subject</label>
                    <input
                      type="text"
                      className="form-control"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      placeholder="Inquiry subject"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Message *</label>
                  <textarea
                    className="form-control"
                    rows="5"
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="Write your message here..."
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={sendingContact}>
                  <Send size={16} /> {sendingContact ? 'Sending...' : 'Send Message'}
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

export default HomePage;
