import { useState } from 'react';
import { IconDisc } from '../icons.jsx';

// Capa com fallback (Discogs às vezes não tem imagem).
export default function Cover({ src, alt, className = '', eager = false }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`cover cover--empty ${className}`} aria-label={alt}>
        <IconDisc size={56} />
      </div>
    );
  }
  return (
    <img
      className={`cover ${className}`}
      src={src}
      alt={alt}
      draggable="false"
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
