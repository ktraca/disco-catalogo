// Procura o disco no Spotify (para o player embutido).
// Precisa de SPOTIFY_CLIENT_ID e SPOTIFY_CLIENT_SECRET (app gratuito em developer.spotify.com).
// Sem elas, responde { enabled: false } e o app simplesmente não mostra os botões de play.

let cached = { token: null, until: 0 };

async function token(env) {
  if (cached.token && Date.now() < cached.until) return cached.token;
  const basic = Buffer.from(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`).toString('base64');
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: `Basic ${basic}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`token ${res.status}`);
  const j = await res.json();
  cached = { token: j.access_token, until: Date.now() + (j.expires_in - 60) * 1000 };
  return cached.token;
}

async function api(path, env) {
  const t = await token(env);
  const res = await fetch('https://api.spotify.com/v1' + path, {
    headers: { Authorization: `Bearer ${t}` },
    signal: AbortSignal.timeout(6000),
  });
  if (res.status === 401) { cached = { token: null, until: 0 }; throw new Error('401'); }
  if (!res.ok) throw new Error(`spotify ${res.status}`);
  return res.json();
}

export const norm = (s) =>
  String(s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/\s-\s.*(remaster|version|edition|deluxe|ao vivo|live).*$/i, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

function score(album, title, artist, year) {
  const t = norm(title), a = norm(artist);
  const at = norm(album.name);
  const aa = norm((album.artists || []).map((x) => x.name).join(' '));
  let s = 0;
  if (at === t) s += 5; else if (at.includes(t) || t.includes(at)) s += 3;
  if (a && (aa.includes(a) || a.includes(aa))) s += 4;
  else if (a && a.split(' ').some((w) => w.length > 2 && aa.includes(w))) s += 2;
  const y = parseInt(album.release_date, 10);
  if (year && y === year) s += 1;
  if (album.album_type === 'compilation') s -= 0.5;
  return s;
}

export async function spotifyLookup(query, env) {
  if (!env.SPOTIFY_CLIENT_ID || !env.SPOTIFY_CLIENT_SECRET) return { status: 200, body: { enabled: false } };
  const title = String(query.title || '').slice(0, 200);
  const artist = String(query.artist || '').replace(/\s\(\d+\)$/, '').slice(0, 200);
  const year = parseInt(query.year, 10) || null;
  if (!title) return { status: 400, body: { error: 'título obrigatório' } };
  try {
    const tries = [
      `album:${title} artist:${artist}`,
      `${title} ${artist}`,
    ];
    let best = null;
    for (const q of tries) {
      const r = await api(`/search?type=album&limit=10&market=BR&q=${encodeURIComponent(q)}`, env);
      for (const al of r.albums?.items || []) {
        const sc = score(al, title, artist, year);
        if (!best || sc > best.sc) best = { al, sc };
      }
      if (best && best.sc >= 8) break;
    }
    if (!best || best.sc < 6) {
      return { status: 200, body: { enabled: true, found: false }, cache: 'public, s-maxage=86400' };
    }
    const tracks = [];
    let url = `/albums/${best.al.id}/tracks?limit=50&market=BR`;
    for (let n = 0; url && n < 4; n++) {
      const page = await api(url, env);
      (page.items || []).forEach((t) =>
        tracks.push({ id: t.id, uri: t.uri, name: t.name, disc: t.disc_number, number: t.track_number, ms: t.duration_ms })
      );
      url = page.next ? page.next.replace('https://api.spotify.com/v1', '') : null;
    }
    return {
      status: 200,
      body: {
        enabled: true,
        found: true,
        album: { id: best.al.id, uri: best.al.uri, name: best.al.name, url: best.al.external_urls?.spotify },
        tracks,
      },
      cache: 'public, s-maxage=604800, stale-while-revalidate=2592000',
    };
  } catch (e) {
    return { status: 502, body: { enabled: true, error: 'Não foi possível consultar o Spotify.' } };
  }
}
