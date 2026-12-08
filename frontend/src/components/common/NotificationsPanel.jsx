import React, { useEffect, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import api from '../../services/api';

const NotificationsPanel = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data);
    } catch (err) {
      console.error('Error loading notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">
          <Bell size={18} style={{ verticalAlign: 'middle', marginRight: 8 }} />
          System & Appointment Notifications
        </span>
      </div>
      <div className="panel-body">
        {loading ? (
          <p>Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No notifications at this time.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {notifications.map((n) => (
              <div
                key={n._id}
                style={{
                  padding: 14,
                  borderRadius: 8,
                  border: '1px solid var(--border-color)',
                  backgroundColor: n.isRead ? '#ffffff' : 'var(--primary-light)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong>{n.title}</strong>
                    <span className="badge badge-info">{n.type}</span>
                  </div>
                  <p style={{ fontSize: '0.88rem', marginTop: 4 }}>{n.message}</p>
                  <small style={{ color: 'var(--text-muted)' }}>
                    {new Date(n.createdAt).toLocaleString()}
                  </small>
                </div>
                {!n.isRead && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => markRead(n._id)}
                  >
                    <Check size={14} /> Mark Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPanel;
