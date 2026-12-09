import { useEffect, useRef, useState } from 'react';
import { IconClose } from '../icons.jsx';

// Player do Spotify embutido (iFrame API oficial). Toca a faixa escolhida;
// com o Spotify logado no navegador (Premium) toca inteira, sem login toca uma prévia.
let apiPromise = null;
function loadApi() {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    window.onSpotifyIframeApiReady = (api) => resolve(api);
    const s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.async = true;
    document.body.appendChild(s);
  });
  return apiPromise;
}

export default function SpotifyPlayer({ track, toggle, onClose, onState }) {
  const host = useRef(null);
  const ctrl = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    loadApi().then((api) => {
      if (!alive || !host.current) return;
      const el = document.createElement('div');
      host.current.appendChild(el);
      api.createController(el, { uri: track.uri, width: '100%', height: 80 }, (c) => {
        ctrl.current = c;
        c.addListener('ready', () => { setReady(true); c.play(); });
        c.addListener('playback_update', (e) => onState?.({ paused: e.data.isPaused, position: e.data.position, duration: e.data.duration }));
      });
    });
    return () => { alive = false; ctrl.current?.destroy?.(); ctrl.current = null; };
  }, []);

  useEffect(() => {
    if (ctrl.current && ready) {
      ctrl.current.loadUri(track.uri);
      ctrl.current.play();
    }
  }, [track.uri, track.n]);

  useEffect(() => {
    if (toggle && ctrl.current && ready) ctrl.current.togglePlay();
  }, [toggle]);

  return (
    <div className="spotify-player" role="region" aria-label="Player do Spotify">
      <div className="spotify-frame" ref={host} />
      <button className="spotify-close" onClick={onClose} aria-label="Fechar player"><IconClose /></button>
    </div>
  );
}
