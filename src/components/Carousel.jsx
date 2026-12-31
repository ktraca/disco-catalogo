import { useEffect, useRef, useState } from 'react';
import Cover from './Cover.jsx';
import { CoverDots } from '../nichoCores.jsx';
import { IconStar } from '../icons.jsx';

// Carrossel em leque: a capa atual na frente, as vizinhas inclinadas atrás.
// Arraste (toque ou mouse), setas do teclado ou roda do mouse para navegar.
export default function Carousel({ items, index, setIndex, onOpen, favs, onLongPress }) {
  const holdTimer = useRef(null);
  const held = useRef(false);
  const stageRef = useRef(null);
  const drag = useRef(null);
  const [offset, setOffset] = useState(0); // fração de capa arrastada
  const [dragging, setDragging] = useState(false);
  const wheelLock = useRef(0);

  const go = (d) => setIndex((i) => Math.max(0, Math.min(items.length - 1, i + d)));

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea')) return;
      if (document.querySelector('.detail, .artist-page, .sheet')) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'Enter' && items[index]) onOpen(items[index]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const width = () => stageRef.current?.offsetWidth || 300;

  const onPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, id: e.pointerId };
    setDragging(true);
    held.current = false;
    clearTimeout(holdTimer.current);
    const card = e.target.closest('[data-rel]');
    if (onLongPress && card && Number(card.dataset.rel) === 0) {
      // segurar a capa da frente abre a marcação de favoritos
      holdTimer.current = setTimeout(() => {
        if (drag.current && !drag.current.moved) {
          held.current = true;
          navigator.vibrate?.(25);
          onLongPress(items[index]);
        }
      }, 650);
    }
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      clearTimeout(holdTimer.current);
      stageRef.current?.setPointerCapture?.(d.id);
    }
    if (d.moved) {
      let f = -dx / (width() * 0.75);
      // resistência nas pontas
      if ((index === 0 && f < 0) || (index === items.length - 1 && f > 0)) f *= 0.3;
      setOffset(f);
    }
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    clearTimeout(holdTimer.current);
    if (!d) return;
    if (held.current) { held.current = false; setOffset(0); return; }
    if (!d.moved) {
      setOffset(0);
      // toque: capa da frente abre detalhes; capa lateral navega até ela
      const card = e.target.closest('[data-rel]');
      if (card) {
        const rel = Number(card.dataset.rel);
        if (rel === 0) onOpen(items[index]);
        else go(rel);
      }
      return;
    }
    const dx = e.clientX - d.x;
    const v = dx / Math.max(1, performance.now() - d.t); // px/ms
    let steps = Math.round(-dx / (width() * 0.75));
    if (steps === 0 && Math.abs(v) > 0.35) steps = v < 0 ? 1 : -1;
    if (steps === 0 && Math.abs(dx) > 50) steps = dx < 0 ? 1 : -1;
    setOffset(0);
    if (steps) go(steps);
  };

  const onWheel = (e) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (Math.abs(delta) < 12) return;
    const now = performance.now();
    if (now - wheelLock.current < 280) return;
    wheelLock.current = now;
    go(delta > 0 ? 1 : -1);
  };

  const pos = index + offset;
  const visible = [];
  for (let i = Math.max(0, index - 4); i <= Math.min(items.length - 1, index + 4); i++) visible.push(i);

  return (
    <div
      className={`stage ${dragging ? 'is-dragging' : ''}`}
      ref={stageRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      onContextMenu={(e) => e.preventDefault()}
      role="listbox"
      aria-label="Discos"
    >
      {visible.map((i) => {
        const d = i - pos;
        const ad = Math.abs(d);
        const sign = Math.sign(d);
        const w = width() * 0.78;
        // leque: deslocamento curto + "balanço" para fora durante a troca
        const swing = Math.sin(Math.min(ad, 1) * Math.PI) * w * 0.38;
        const x = sign * (Math.min(ad, 1) * 34 + Math.max(0, Math.min(ad, 3) - 1) * 12 + swing);
        const rot = sign * Math.min(ad, 3) * 7;
        const scale = 1 - Math.min(ad, 3) * 0.075;
        const opacity = ad > 3.2 ? 0 : ad < 0.5 ? 1 : 1 - Math.min(ad, 3) * 0.22;
        const item = items[i];
        return (
          <div
            key={item.instanceId || item.id}
            className="card"
            data-rel={i - index}
            role="option"
            aria-selected={i === index}
            style={{
              transform: `translateX(${x}px) rotate(${rot}deg) scale(${scale})`,
              zIndex: 100 - Math.round(ad * 10),
              opacity,
              filter: ad > 0.5 ? `saturate(${1 - Math.min(ad, 2) * 0.35}) brightness(${1 + Math.min(ad, 2) * 0.06})` : 'none',
            }}
          >
            <Cover src={item.cover} alt={`${item.title} — ${item.artist}`} eager={ad < 2} />
            <CoverDots item={item} />
            {favs?.has(item.id) && <span className="fav-badge fav-badge--lg"><IconStar filled size={16} /></span>}
          </div>
        );
      })}
    </div>
  );
}
