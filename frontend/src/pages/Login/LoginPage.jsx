import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import { useAuth } from '../../context/AuthContext';
import { roleHomeRoutes } from '../../config/navigation';

const demoAccounts = [
  { role: 'Admin', email: 'admin@fuuastmedical.pk', pass: 'Admin@123' },
  { role: 'Doctor', email: 'doctor@fuuastmedical.pk', pass: 'Password@123' },
  { role: 'Patient', email: 'patient@fuuastmedical.pk', pass: 'Password@123' },
  { role: 'Receptionist', email: 'reception@fuuastmedical.pk', pass: 'Password@123' },
  { role: 'Inventory Staff', email: 'inventory@fuuastmedical.pk', pass: 'Password@123' },
];

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedInUser = await login(email, password);
      navigate(roleHomeRoutes[loggedInUser.role] || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demo) => {
    setEmail(demo.email);
    setPassword(demo.pass);
  };

  return (
    <div>
      <Navbar />
      <div className="auth-wrapper">
        <div className="auth-card">
          <h2 style={{ marginBottom: 6 }}>Portal Login</h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 20 }}>
            Sign in to access your Admin, Doctor, Patient, Receptionist, or Inventory portal.
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              <LogIn size={18} /> {loading ? 'Signing In...' : 'Login'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 16, fontSize: '0.88rem' }}>
            New patient?{' '}
            <Link to="/register" style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>
              Register Patient Account
            </Link>
          </p>

          <div className="demo-box">
            <strong>Quick Demo Credentials (Seeded Accounts):</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {demoAccounts.map((d) => (
                <button
                  key={d.role}
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => fillDemo(d)}
                  style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                >
                  {d.role}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default LoginPage;
