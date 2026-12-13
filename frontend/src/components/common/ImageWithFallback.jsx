import React, { useState } from 'react';
import { Building2 } from 'lucide-react';

/**
 * Displays an image cleanly with object-fit and falls back to a neat
 * initials or icon placeholder if the local image file is missing.
 */
const ImageWithFallback = ({
  src,
  alt,
  fallbackText = '',
  className = '',
  isLogo = false,
}) => {
  const [hasError, setHasError] = useState(false);

  const getInitials = (text) => {
    if (!text) return 'FM';
    return text
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  };

  if (!src || hasError) {
    if (isLogo) {
      return <Building2 size={24} color="#0f2c59" />;
    }
    return (
      <div className="image-placeholder">
        <div className="placeholder-initials">{getInitials(fallbackText || alt)}</div>
        <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{fallbackText || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
      loading="lazy"
      decoding="async"
    />
  );
};

export default ImageWithFallback;
