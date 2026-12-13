import { useEffect, useRef, useState } from 'react';
import { IconDisc, IconPin, IconPeople, IconCheck } from '../icons.jsx';

// Um só título no topo: tocar nele abre o menu com as páginas do app.
const PAGES = [
  { id: 'discs', hash: '#/', label: 'Discos', hint: 'O catálogo das coleções', Icon: () => <IconDisc size={20} /> },
  { id: 'artists', hash: '#/artistas', label: 'Artistas', hint: 'Discos agrupados por artista', Icon: () => <IconPeople size={20} /> },
  { id: 'find', hash: '#/localizar', label: 'Localizar', hint: 'Onde cada disco está na estante', Icon: () => <IconPin size={20} /> },
];

export default function PageMenu({ page, onGo }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = PAGES.find((p) => p.id === page) || PAGES[0];

  useEffect(() => {
    if (!open) return;
    const away = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const key = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', away);
    window.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', away); window.removeEventListener('keydown', key); };
  }, [open]);

  return (
    <div className="page-menu" ref={ref}>
      <button className="page-menu-btn display" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}>
        {current.label}
        <svg className={`page-menu-chev ${open ? 'is-open' : ''}`} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open && (
        <div className="page-menu-list" role="menu">
          {PAGES.map((p) => (
            <button
              key={p.id}
              role="menuitem"
              className={`page-menu-item ${p.id === page ? 'is-on' : ''}`}
              onClick={() => { setOpen(false); if (p.id !== page) onGo(p.hash); }}
            >
              <span className="page-menu-icon"><p.Icon /></span>
              <span className="page-menu-text"><strong>{p.label}</strong><small>{p.hint}</small></span>
              {p.id === page && <span className="page-menu-check"><IconCheck /></span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
