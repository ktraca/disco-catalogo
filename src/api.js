// Cliente: fala só com o nosso proxy (/api/discogs). O token nunca passa por aqui.

const COLLECTION_KEY = 'disco:collection:v3:';
const COLLECTION_TTL = 30 * 60 * 1000; // 30 min
const RELEASE_PREFIX = 'disco:release:v1:';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(params, tries = 2) {
  const res = await fetch('/api/discogs?' + new URLSearchParams(params));
  if (res.status === 429 && tries > 0) {
    // limite de requisições do Discogs: espera um pouco e tenta de novo
    await sleep(4000);
    return get(params, tries - 1);
  }
  let data = {};
  try { data = await res.json(); } catch { /* ignore */ }
  if (!res.ok) throw new Error(data.error || `Erro ${res.status}`);
  return data;
}

export function artistName(artists = []) {
  return artists
    .map((a, i) => {
      const name = (a.anv || a.name || '').replace(/\s\(\d+\)$/, '');
      if (i === artists.length - 1) return name;
      const join = (a.join || '').trim();
      return name + (join && join !== ',' ? ` ${join} ` : ', ');
    })
    .join('');
}

function normalize(r) {
  const b = r.basic_information || {};
  const fmt = (b.formats || [])[0];
  return {
    id: b.id,
    instanceId: r.instance_id,
    title: b.title || 'Sem título',
    artist: artistName(b.artists) || 'Artista desconhecido',
    artists: (b.artists || []).map((a) => ({ id: a.id, name: (a.name || '').replace(/\s\(\d+\)$/, '') })),
    year: b.year || null,
    genres: b.genres || [],
    styles: b.styles || [],
    cover: b.cover_image && !b.cover_image.includes('spacer.gif') ? b.cover_image : null,
    thumb: b.thumb || null,
    label: b.labels?.[0]?.name?.replace(/\s\(\d+\)$/, '') || null,
    format: fmt ? [fmt.name, ...(fmt.descriptions || [])].join(' · ') : null,
    added: r.date_added || null,
    rating: r.rating || 0,
  };
}

export async function loadUsers() {
  return (await get({ type: 'users' })).users || [];
}

export async function loadCollection(user, { force = false } = {}) {
  const cacheKey = COLLECTION_KEY + user.toLowerCase();
  if (!force) {
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (cached && Date.now() - cached.at < COLLECTION_TTL) return cached.items;
    } catch { /* ignore */ }
  }
  const first = await get({ type: 'collection', user, page: 1 });
  const pages = first.pagination?.pages || 1;
  const all = [...(first.releases || [])];
  // Páginas restantes em lotes pequenos (respeitando o limite de 60 req/min do Discogs).
  for (let p = 2; p <= pages; p += 3) {
    const batch = [];
    for (let q = p; q < p + 3 && q <= pages; q++) batch.push(get({ type: 'collection', user, page: q }));
    for (const r of await Promise.all(batch)) all.push(...(r.releases || []));
  }
  const items = all.map(normalize);
  try { localStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), items })); } catch { /* cheio */ }
  return items;
}

export async function loadRelease(id) {
  const key = RELEASE_PREFIX + id;
  try {
    const cached = JSON.parse(localStorage.getItem(key) || 'null');
    if (cached) return cached;
  } catch { /* ignore */ }
  const r = await get({ type: 'release', id });
  const slim = {
    id: r.id,
    title: r.title,
    artist: artistName(r.artists),
    year: r.year || null,
    released: r.released_formatted || r.released || null,
    country: r.country || null,
    genres: r.genres || [],
    styles: r.styles || [],
    labels: (r.labels || []).map((l) => ({ name: l.name.replace(/\s\(\d+\)$/, ''), catno: l.catno })),
    formats: (r.formats || []).map((f) => [f.qty > 1 ? `${f.qty}×` : '', f.name, ...(f.descriptions || [])].filter(Boolean).join(' ')),
    image: r.images?.find((i) => i.type === 'primary')?.uri || r.images?.[0]?.uri || null,
    tracklist: (r.tracklist || []).map((t) => ({
      position: t.position,
      title: t.title,
      duration: t.duration,
      type: t.type_,
      artists: t.artists ? artistName(t.artists) : null,
      sub: (t.sub_tracks || []).map((s) => ({ position: s.position, title: s.title, duration: s.duration })),
    })),
    notes: r.notes || null,
    uri: r.uri || `https://www.discogs.com/release/${r.id}`,
  };
  try { localStorage.setItem(key, JSON.stringify(slim)); } catch { /* cheio */ }
  return slim;
}

export async function loadProfile(user) {
  try { return await get({ type: 'profile', user }); } catch { return { username: user }; }
}

// Artistas: foto e biografia. Carregados um por vez (o Discogs permite ~60 chamadas/min)
// e guardados no navegador por 30 dias.
const ARTIST_PREFIX = 'disco:artist:v1:';
const ARTIST_TTL = 30 * 24 * 60 * 60 * 1000;
const artistMem = new Map();
let artistQueue = Promise.resolve();

export function cachedArtist(id) {
  try {
    const c = JSON.parse(localStorage.getItem(ARTIST_PREFIX + id) || 'null');
    if (c && Date.now() - c.at < ARTIST_TTL) return c.data;
  } catch { /* ignore */ }
  return null;
}

export function loadArtist(id, { priority = false } = {}) {
  if (artistMem.has(id)) return artistMem.get(id);
  const hit = cachedArtist(id);
  if (hit) return Promise.resolve(hit);
  const fetchIt = () =>
    get({ type: 'artist', id }).then((data) => {
      try { localStorage.setItem(ARTIST_PREFIX + id, JSON.stringify({ at: Date.now(), data })); } catch { /* cheio */ }
      return data;
    });
  let p;
  if (priority) {
    p = fetchIt(); // página do artista aberta: não espera a fila
  } else {
    p = artistQueue.then(fetchIt);
    artistQueue = p.catch(() => {}).then(() => sleep(1100));
  }
  artistMem.set(id, p);
  p.catch(() => artistMem.delete(id));
  return p;
}

// Remove a marcação do Discogs ([a=Nome], [l=Selo], [url=...]texto[/url], [b] etc.)
export function cleanBio(text = '') {
  return text
    .replace(/\[(a|l|m|r)=([^\]]+)\]/g, '$2')
    .replace(/\[(a|l|m|r)\d+\]/g, '')
    .replace(/\[url=[^\]]*\]([\s\S]*?)\[\/url\]/g, '$1')
    .replace(/\[\/?(b|i|u)\]/g, '')
    .replace(/ \(\d+\)/g, '')
    .replace(/ {2,}/g, ' ')
    .replace(/\r/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
