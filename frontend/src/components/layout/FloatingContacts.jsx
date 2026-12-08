import React from 'react';
import { Phone, Mail, MessageCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const FloatingContacts = () => {
  const { hospitalSettings } = useAuth();

  const whatsappUrl = `https://wa.me/${hospitalSettings.whatsappNumber}?text=${encodeURIComponent(
    hospitalSettings.whatsappMessage ||
      'Hello, I would like to get information about hospital services and appointments.'
  )}`;

  return (
    <div className="floating-contacts no-print">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        className="floating-btn floating-whatsapp"
        title="Chat on WhatsApp"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle size={24} />
      </a>
      <a
        href={`tel:${hospitalSettings.phone}`}
        className="floating-btn floating-call"
        title={`Call ${hospitalSettings.phone}`}
        aria-label="Call Hospital"
      >
        <Phone size={22} />
      </a>
      <a
        href={`mailto:${hospitalSettings.email}`}
        className="floating-btn floating-email"
        title={`Email ${hospitalSettings.email}`}
        aria-label="Email Hospital"
      >
        <Mail size={22} />
      </a>
    </div>
  );
};

export default FloatingContacts;
