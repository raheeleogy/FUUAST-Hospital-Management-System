import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { hospitalInfo as defaultHospitalInfo } from '../config/hospitalInfo';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('hms_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);
  const [hospitalSettings, setHospitalSettings] = useState(defaultHospitalInfo);

  // Fetch centralized hospital settings from backend if available
  const loadHospitalSettings = async () => {
    try {
      const { data } = await api.get('/settings');
      if (data) {
        setHospitalSettings((prev) => ({
          ...prev,
          name: data.hospitalName || prev.name,
          tagline: data.tagline || prev.tagline,
          address: data.address || prev.address,
          location: data.location || prev.location,
          phone: data.phone || prev.phone,
          whatsappNumber: data.whatsappNumber || prev.whatsappNumber,
          email: data.email || prev.email,
          website: data.website || prev.website,
          workingHours: data.workingHours || prev.workingHours,
          hero: {
            ...prev.hero,
            headline: data.heroHeadline || prev.hero.headline,
            subtext: data.heroSubtext || prev.hero.subtext,
          },
          about: {
            ...prev.about,
            summary: data.aboutSummary || prev.about.summary,
          },
        }));
      }
    } catch (error) {
      // Fallback gracefully to centralized hospitalInfo.js
    }
  };

  useEffect(() => {
    loadHospitalSettings();

    const verifyToken = async () => {
      const token = localStorage.getItem('hms_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get('/auth/me');
        setUser(data.user);
        localStorage.setItem('hms_user', JSON.stringify(data.user));
      } catch (error) {
        localStorage.removeItem('hms_token');
        localStorage.removeItem('hms_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('hms_token', data.token);
    localStorage.setItem('hms_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (formData) => {
    const { data } = await api.post('/auth/register', formData);
    localStorage.setItem('hms_token', data.token);
    localStorage.setItem('hms_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // Ignore network errors on logout
    }
    localStorage.removeItem('hms_token');
    localStorage.removeItem('hms_user');
    setUser(null);
  };

  const refreshUser = async () => {
    const { data } = await api.get('/auth/me');
    setUser(data.user);
    localStorage.setItem('hms_user', JSON.stringify(data.user));
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        hospitalSettings,
        loadHospitalSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
