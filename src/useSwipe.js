import { useEffect, useRef } from 'react';

// Arrastar o dedo para os lados num elemento, sem atrapalhar a rolagem vertical.
// Ignora gestos que começam em áreas que já rolam na horizontal (chips, carrossel...).
const IGNORE = '.chips, .artist-row, .stage, input, textarea, .sheet';

export function useSwipe(ref, { onLeft, onRight, enabled = true }) {
  const cb = useRef({ onLeft, onRight });
  cb.current = { onLeft, onRight };

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let start = null;
    const down = (x, y, target) => {
      start = target.closest(IGNORE) ? null : { x, y, t: Date.now() };
    };
    const up = (x, y) => {
      if (!start) return;
      const dx = x - start.x;
      const dy = y - start.y;
      const dt = Date.now() - start.t;
      start = null;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6 || dt > 900) return;
      // dedo para a esquerda = próximo; para a direita = anterior
      if (dx < 0) cb.current.onLeft?.();
      else cb.current.onRight?.();
    };
    const ts = (e) => e.touches.length === 1 ? down(e.touches[0].clientX, e.touches[0].clientY, e.target) : (start = null);
    const te = (e) => up(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    // mouse (computador): arrastar com o botão pressionado
    const md = (e) => e.pointerType === 'mouse' && e.button === 0 && down(e.clientX, e.clientY, e.target);
    const mu = (e) => e.pointerType === 'mouse' && up(e.clientX, e.clientY);
    el.addEventListener('touchstart', ts, { passive: true });
    el.addEventListener('touchend', te, { passive: true });
    el.addEventListener('pointerdown', md);
    el.addEventListener('pointerup', mu);
    return () => {
      el.removeEventListener('touchstart', ts);
      el.removeEventListener('touchend', te);
      el.removeEventListener('pointerdown', md);
      el.removeEventListener('pointerup', mu);
    };
  }, [ref, enabled]);
}
