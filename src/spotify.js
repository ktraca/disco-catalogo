// Spotify: encontra o disco (pelo servidor) e casa as faixas do Discogs com as do Spotify.
import { norm } from '../server/spotify.js';

const PREFIX = 'disco:spotify:v1:';
const TTL_FOUND = 30 * 24 * 3600 * 1000;
const TTL_MISS = 24 * 3600 * 1000;

export async function loadSpotify(item) {
  const key = PREFIX + item.id;
  try {
    const c = JSON.parse(localStorage.getItem(key) || 'null');
    if (c && Date.now() - c.at < (c.data.found ? TTL_FOUND : TTL_MISS)) return c.data;
  } catch { /* ignore */ }
  const params = new URLSearchParams({ type: 'spotify', title: item.title, artist: item.artist, year: item.year || '' });
  const res = await fetch('/api/discogs?' + params);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Erro ${res.status}`);
  if (data.enabled) {
    try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch { /* cheio */ }
  }
  return data;
}

// Devolve um Map: índice da faixa no Discogs -> faixa do Spotify
export function matchTracks(discogsTracks, spotifyTracks) {
  const map = new Map();
  if (!spotifyTracks?.length) return map;
  const songs = discogsTracks.map((t, i) => ({ t, i })).filter(({ t }) => t.type !== 'heading');
  const used = new Set();
  // 1) pelo nome
  songs.forEach(({ t, i }) => {
    const n = norm(t.title);
    if (!n) return;
    const hit =
      spotifyTracks.find((s) => !used.has(s.id) && norm(s.name) === n) ||
      spotifyTracks.find((s) => !used.has(s.id) && (norm(s.name).startsWith(n) || n.startsWith(norm(s.name))) && Math.min(n.length, norm(s.name).length) >= 4);
    if (hit) { map.set(i, hit); used.add(hit.id); }
  });
  // 2) mesma quantidade de faixas: o que sobrou casa pela ordem
  if (songs.length === spotifyTracks.length) {
    songs.forEach(({ i }, k) => {
      if (!map.has(i) && !used.has(spotifyTracks[k].id)) { map.set(i, spotifyTracks[k]); used.add(spotifyTracks[k].id); }
    });
  }
  return map;
}
