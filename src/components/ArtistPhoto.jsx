import { useEffect, useRef, useState } from 'react';
import { cachedArtist, loadArtist } from '../api.js';

const initials = (name) =>
  name.replace(/^(the|os|as)\s+/i, '').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

// Foto redonda do artista. Só busca no Discogs quando aparece na tela.
export default function ArtistPhoto({ id, name, size = 84, priority = false, onData }) {
  const ref = useRef(null);
  const [data, setData] = useState(() => cachedArtist(id));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (data) { onData?.(data); return; }
    let alive = true;
    const go = () => loadArtist(id, { priority }).then((d) => { if (alive) { setData(d); onData?.(d); } }).catch(() => {});
    if (priority) { go(); return () => { alive = false; }; }
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { go(); return () => { alive = false; }; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); go(); }
    }, { rootMargin: '200px' });
    io.observe(el);
    return () => { alive = false; io.disconnect(); };
  }, [id]);

  const src = size > 100 ? data?.image || data?.thumb : data?.thumb || data?.image;
  return (
    <span className="artist-photo" ref={ref} style={{ width: size, height: size, fontSize: size * 0.32 }}>
      {src && !failed ? (
        <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        <span className="artist-initials">{initials(name)}</span>
      )}
    </span>
  );
}
