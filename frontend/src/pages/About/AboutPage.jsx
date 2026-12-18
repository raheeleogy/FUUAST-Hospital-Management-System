import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import FloatingContacts from '../../components/layout/FloatingContacts';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import { useAuth } from '../../context/AuthContext';
import { teamData } from '../../config/teamData';

const AboutPage = () => {
  const { hospitalSettings } = useAuth();

  return (
    <div>
      <Navbar />
      <div className="page-banner">
        <div className="container">
          <h1>About {hospitalSettings.name}</h1>
          <p>{hospitalSettings.tagline}</p>
        </div>
      </div>

      <section className="section section-light">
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
              <span className="section-tag">Who We Are</span>
              <h2 className="section-title">{hospitalSettings.about.title}</h2>
              <p style={{ marginBottom: 16 }}>{hospitalSettings.about.summary}</p>
              <div className="about-highlights">
                {hospitalSettings.about.highlights.map((item) => (
                  <div className="about-highlight-card" key={item.title}>
                    <h4>{item.title}</h4>
                    <p>{item.text}</p>
                  </div>
                ))}
              </div>
              <p style={{ fontWeight: 600, color: 'var(--primary-dark)' }}>
                {hospitalSettings.about.commitment}
              </p>
              <div style={{ marginTop: 20, display: 'flex', gap: 12 }}>
                <Link to="/book-appointment" className="btn btn-accent">
                  Book Appointment
                </Link>
                <Link to="/doctors" className="btn btn-outline">
                  Meet Our Doctors
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Leadership</span>
            <h2 className="section-title">Hospital Management Team</h2>
          </div>
          <div className="founder-feature">
            <div className="founder-feature-photo">
              <ImageWithFallback
                src="/images/raheel.jpg"
                alt="Raheel"
                fallbackText="Raheel"
              />
            </div>
            <div className="founder-feature-content">
              <span className="founder-kicker">Project Founder</span>
              <h3>Raheel</h3>
              <p className="founder-designation">Founder &amp; Project Lead</p>
              <blockquote className="founder-quote">
                “If you can't do great things, do small things in a great way”.
              </blockquote>
            </div>
          </div>

          <div className="cards-grid-4">
            {teamData.map((member) => (
              <div className="team-card" key={member.id}>
                <div className="team-photo-wrap">
                  <ImageWithFallback src={member.image} alt={member.name} fallbackText={member.name} />
                </div>
                <div className="card-body">
                  <div className="card-subtitle-green">{member.designation}</div>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>{member.name}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{member.description}</p>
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

export default AboutPage;
