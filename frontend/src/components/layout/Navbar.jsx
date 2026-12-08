import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Phone, Mail, Clock, Menu, X, CalendarPlus, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { publicNavLinks, roleHomeRoutes } from '../../config/navigation';
import ImageWithFallback from '../common/ImageWithFallback';

const Navbar = () => {
  const { user, logout, hospitalSettings } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleDepartmentClick = (e, path) => {
    setMenuOpen(false);
    if (path === '/#departments') {
      e.preventDefault();
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById('departments');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <>
      <div className="top-info-bar">
        <div className="container top-info-inner">
          <div className="top-info-items">
            <a href={`tel:${hospitalSettings.phone}`} className="top-info-item">
              <Phone size={14} /> {hospitalSettings.phone}
            </a>
            <a href={`mailto:${hospitalSettings.email}`} className="top-info-item">
              <Mail size={14} /> {hospitalSettings.email}
            </a>
          </div>
          <div className="top-info-item">
            <Clock size={14} /> {hospitalSettings.workingHours}
          </div>
        </div>
      </div>

      <header className="public-navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand-link" onClick={() => setMenuOpen(false)}>
            <div className="brand-logo-box">
              <ImageWithFallback
                src={hospitalSettings.logoPath}
                alt={hospitalSettings.name}
                className="brand-logo-img"
                isLogo
              />
            </div>
            <div>
              <div className="brand-title">{hospitalSettings.name}</div>
              <div className="brand-subtitle">{hospitalSettings.location}</div>
            </div>
          </Link>

          <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
            {publicNavLinks.map((item) => (
              <li key={item.path}>
                {item.path.includes('#') ? (
                  <a
                    href={item.path}
                    className="nav-link-item"
                    onClick={(e) => handleDepartmentClick(e, item.path)}
                  >
                    {item.label}
                  </a>
                ) : (
                  <NavLink
                    to={item.path}
                    className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>

          <div className={`nav-actions ${menuOpen ? 'open' : ''}`}>
            <Link
              to="/book-appointment"
              className="btn btn-accent btn-sm"
              onClick={() => setMenuOpen(false)}
            >
              <CalendarPlus size={16} /> Book Appointment
            </Link>

            {user ? (
              <>
                <Link
                  to={roleHomeRoutes[user.role] || '/patient'}
                  className="btn btn-primary btn-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  <LayoutDashboard size={16} /> {user.role} Portal
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-outline btn-sm"
                  title="Logout"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="btn btn-outline btn-sm"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>
    </>
  );
};

export default Navbar;
