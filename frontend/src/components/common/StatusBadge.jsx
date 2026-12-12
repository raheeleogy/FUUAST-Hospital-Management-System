import React from 'react';

const StatusBadge = ({ status }) => {
  const normalized = String(status || '').toLowerCase();

  let badgeClass = 'badge-cancelled';
  if (
    normalized === 'pending' ||
    normalized === 'pending verification' ||
    normalized === 'requested' ||
    normalized === 'in progress'
  ) {
    badgeClass = 'badge-pending';
  } else if (
    normalized === 'confirmed' ||
    normalized === 'verified' ||
    normalized === 'paid' ||
    normalized === 'available' ||
    normalized === 'completed' ||
    normalized === 'active'
  ) {
    badgeClass = 'badge-confirmed';
  } else if (
    normalized === 'rejected' ||
    normalized === 'unpaid' ||
    normalized === 'expired' ||
    normalized === 'low stock'
  ) {
    badgeClass = 'badge-rejected';
  } else if (normalized === 'partially paid' || normalized === 'sample collected' || normalized === 'new') {
    badgeClass = 'badge-info';
  } else if (normalized === 'cancelled' || normalized === 'inactive') {
    badgeClass = 'badge-cancelled';
  }

  return <span className={`badge ${badgeClass}`}>{status}</span>;
};

export default StatusBadge;
