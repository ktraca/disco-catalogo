import { useRef } from 'react';

// Segurar o dedo (ou o mouse) sobre um elemento por `ms` milissegundos.
export function useLongPress(onLong, ms = 650) {
  const timer = useRef(null);
  const start = useRef(null);
  const fired = useRef(false);
  const clear = () => { clearTimeout(timer.current); timer.current = null; };
  return {
    handlers: {
      onPointerDown: (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        fired.current = false;
        start.current = { x: e.clientX, y: e.clientY };
        clear();
        timer.current = setTimeout(() => {
          fired.current = true;
          navigator.vibrate?.(25);
          onLong();
        }, ms);
      },
      onPointerMove: (e) => {
        if (timer.current && start.current && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 10) clear();
      },
      onPointerUp: clear,
      onPointerLeave: clear,
      onPointerCancel: clear,
      onContextMenu: (e) => e.preventDefault(),
    },
    // true se o último toque virou "segurar" (para ignorar o clique que vem depois)
    consumed: () => { const f = fired.current; fired.current = false; return f; },
  };
}
