import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Globe, Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ImageWithFallback from '../common/ImageWithFallback';

const Footer = () => {
  const { hospitalSettings } = useAuth();

  return (
    <footer className="public-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div className="brand-logo-box" style={{ background: '#ffffff' }}>
                <ImageWithFallback
                  src={hospitalSettings.logoPath}
                  alt={hospitalSettings.name}
                  className="brand-logo-img"
                  isLogo
                />
              </div>
              <div>
                <h3 style={{ color: '#ffffff', fontSize: '1.1rem' }}>{hospitalSettings.name}</h3>
                <span style={{ fontSize: '0.78rem', color: '#86efac' }}>
                  {hospitalSettings.location}
                </span>
              </div>
            </div>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.65 }}>
              {hospitalSettings.about?.summary}
            </p>
            <div className="footer-social-row">
              <a
                href={hospitalSettings.socialLinks?.facebook || '#'}
                target="_blank"
                rel="noreferrer"
                className="footer-social-btn"
                aria-label="Facebook"
              >
                <Facebook size={16} />
              </a>
              <a
                href={hospitalSettings.socialLinks?.instagram || '#'}
                target="_blank"
                rel="noreferrer"
                className="footer-social-btn"
                aria-label="Instagram"
              >
                <Instagram size={16} />
              </a>
              <a
                href={hospitalSettings.socialLinks?.linkedin || '#'}
                target="_blank"
                rel="noreferrer"
                className="footer-social-btn"
                aria-label="LinkedIn"
              >
                <Linkedin size={16} />
              </a>
              <a
                href={hospitalSettings.socialLinks?.twitter || '#'}
                target="_blank"
                rel="noreferrer"
                className="footer-social-btn"
                aria-label="Twitter"
              >
                <Twitter size={16} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="footer-title">Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/doctors">Our Doctors</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/book-appointment">Book Appointment</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/login">Portal Login</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Hospital Services</h4>
            <ul className="footer-links">
              <li><Link to="/services">General Consultation</Link></li>
              <li><Link to="/services">Emergency Care</Link></li>
              <li><Link to="/services">Laboratory Services</Link></li>
              <li><Link to="/services">Pharmacy & Medicines</Link></li>
              <li><Link to="/services">Medical Checkups</Link></li>
              <li><Link to="/services">Medical Inventory</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Contact Details</h4>
            <ul className="footer-links">
              <li style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <MapPin size={16} style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{hospitalSettings.address}</span>
              </li>
              <li>
                <a href={`tel:${hospitalSettings.phone}`} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Phone size={16} /> {hospitalSettings.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${hospitalSettings.email}`} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Mail size={16} /> {hospitalSettings.email}
                </a>
              </li>
              <li style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Globe size={16} /> {hospitalSettings.website}
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            &copy; {new Date().getFullYear()} {hospitalSettings.name}. All rights reserved.
          </span>
          <span>FUUAST University Islamabad — Web Engineering Project</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
