import React from 'react';
import { Phone, Mail } from 'lucide-react';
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
        <svg
          viewBox="0 0 32 32"
          width="26"
          height="26"
          role="img"
          aria-hidden="true"
          focusable="false"
        >
          <path
            fill="currentColor"
            d="M16.04 3.2c-7.06 0-12.8 5.7-12.8 12.72 0 2.25.6 4.45 1.73 6.4L3.2 28.8l6.65-1.73a12.9 12.9 0 0 0 6.18 1.57h.01c7.05 0 12.8-5.7 12.8-12.72 0-3.4-1.33-6.6-3.74-9.02a12.72 12.72 0 0 0-9.06-3.7Zm0 23.28h-.01a10.65 10.65 0 0 1-5.43-1.49l-.39-.23-3.95 1.03 1.05-3.84-.25-.4a10.53 10.53 0 0 1-1.63-5.63c0-5.84 4.77-10.59 10.62-10.59 2.83 0 5.49 1.1 7.49 3.1a10.5 10.5 0 0 1 3.12 7.48c0 5.84-4.77 10.59-10.62 10.59Zm5.83-7.93c-.32-.16-1.88-.92-2.17-1.02-.29-.1-.5-.16-.71.16-.21.31-.82 1.02-1 1.23-.19.21-.37.24-.69.08-.32-.16-1.34-.49-2.55-1.56-.94-.83-1.57-1.86-1.75-2.17-.18-.31-.02-.48.14-.64.14-.14.32-.37.48-.55.16-.18.21-.31.32-.52.1-.21.05-.39-.03-.55-.08-.16-.71-1.7-.97-2.33-.25-.61-.51-.53-.71-.54h-.61c-.21 0-.55.08-.84.39-.29.31-1.1 1.07-1.1 2.61s1.13 3.03 1.29 3.24c.16.21 2.22 3.38 5.37 4.74.75.32 1.33.52 1.78.66.75.24 1.43.21 1.97.13.6-.09 1.88-.77 2.15-1.52.26-.76.26-1.41.18-1.55-.08-.13-.29-.21-.61-.37Z"
          />
        </svg>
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
