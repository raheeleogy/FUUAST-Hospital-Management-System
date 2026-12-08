import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Home, Menu, X, UserCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ImageWithFallback from '../common/ImageWithFallback';

/**
 * Shared Portal Layout (Sidebar + Topbar) for Admin, Doctor, Patient,
 * Receptionist, and Inventory Staff dashboards.
 */
const DashboardLayout = ({ title, navItems, activeTab, onTabChange, children }) => {
  const { user, logout, hospitalSettings } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSelect = (id) => {
    onTabChange(id);
    setSidebarOpen(false);
  };

  return (
    <div className="dashboard-layout">
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo-box" style={{ background: '#ffffff', width: 40, height: 40 }}>
            <ImageWithFallback
              src={hospitalSettings.logoPath}
              alt={hospitalSettings.name}
              className="brand-logo-img"
              isLogo
            />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="sidebar-brand-title">{hospitalSettings.shortName || 'Fuuast Medical'}</div>
            <div className="sidebar-role-tag">{user?.role} Portal</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                {Icon && <Icon size={18} />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <Link to="/" className="sidebar-link">
            <Home size={18} />
            <span>Public Website</span>
          </Link>
          <button type="button" className="sidebar-link" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="sidebar-toggle-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle Sidebar"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 className="topbar-title">{title}</h1>
          </div>

          <div className="topbar-right">
            <div className="user-chip">
              <UserCircle size={18} />
              <span>{user?.name}</span>
            </div>
          </div>
        </header>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
