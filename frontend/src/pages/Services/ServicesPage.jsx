import React from 'react';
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
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import FloatingContacts from '../../components/layout/FloatingContacts';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import { useAuth } from '../../context/AuthContext';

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

const ServicesPage = () => {
  const { hospitalSettings } = useAuth();

  return (
    <div>
      <Navbar />
      <div className="page-banner">
        <div className="container">
          <h1>Hospital Services & Facilities</h1>
          <p>Explore our clinical, diagnostic, pharmacy, and inventory-supported healthcare services.</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="cards-grid-4">
            {hospitalSettings.services.map((service) => {
              const Icon = iconMap[service.icon] || Stethoscope;
              return (
                <div className="service-card" key={service.id}>
                  <div className="service-icon-box">
                    <Icon size={24} />
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </div>
              );
            })}
          </div>
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Link to="/book-appointment" className="btn btn-accent">
              Book an Appointment Now
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Infrastructure</span>
            <h2 className="section-title">Our Facilities</h2>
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
                  <h3>{facility.title}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    {facility.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      <FloatingContacts />
    </div>
  );
};

export default ServicesPage;
