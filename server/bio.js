// Biografia em português do Brasil, sem configuração extra:
//  1. Se o Discogs tiver link para a Wikipédia, usa o resumo do artigo em português.
//  2. Senão, traduz o texto do Discogs (DeepL se houver DEEPL_API_KEY, senão MyMemory, gratuito).
//  3. Se nada der certo, devolve o original em inglês.
// O resultado fica em cache na Vercel (7 dias) e no navegador (30 dias).

const UA = 'DiscoCatalogo/1.2 (https://github.com/ktraca/disco-catalogo)';

// Remove a marcação do Discogs ([a=Nome], [l=Selo], [url=...]texto[/url], [b] etc.)
export function cleanBio(text = '') {
  return String(text)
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

async function getJson(url, init = {}) {
  try {
    const res = await fetch(url, {
      ...init,
      headers: { 'User-Agent': UA, Accept: 'application/json', ...(init.headers || {}) },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function wikiLinks(urls = []) {
  return urls
    .map((u) => /^https?:\/\/([a-z-]+)\.(?:m\.)?wikipedia\.org\/wiki\/([^?#]+)/i.exec(String(u).trim()))
    .filter(Boolean)
    .map((m) => {
      let title = m[2];
      try { title = decodeURIComponent(title); } catch { /* mantém */ }
      return { lang: m[1].toLowerCase(), title: title.replace(/_/g, ' ') };
    });
}

export async function wikipediaPt(urls) {
  const links = wikiLinks(urls);
  let title = links.find((l) => l.lang === 'pt')?.title;
  if (!title) {
    for (const l of links.slice(0, 3)) {
      const q = await getJson(
        `https://${l.lang}.wikipedia.org/w/api.php?action=query&format=json&prop=langlinks&lllang=pt&redirects=1&titles=${encodeURIComponent(l.title)}`
      );
      const page = q?.query?.pages && Object.values(q.query.pages)[0];
      const pt = page?.langlinks?.[0]?.['*'];
      if (pt) { title = pt; break; }
    }
  }
  if (!title) return null;
  const s = await getJson(`https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`);
  if (!s?.extract || s.type === 'disambiguation') return null;
  return { text: s.extract.trim(), url: s.content_urls?.mobile?.page || s.content_urls?.desktop?.page || null };
}

// divide em pedaços de até ~450 caracteres, sem quebrar frases
function chunks(text, max = 450) {
  const out = [];
  for (const para of text.split('\n')) {
    if (!para.trim()) { out.push(''); continue; }
    const sentences = para.match(/[^.!?]+[.!?]*\s*/g) || [para];
    let cur = '';
    for (const s of sentences) {
      if ((cur + s).length > max && cur) { out.push(cur.trim()); cur = ''; }
      cur += s;
    }
    out.push(cur.trim());
    out.push('\n');
  }
  return out;
}

async function deepl(text, key) {
  const host = key.endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
  const r = await getJson(`https://${host}/v2/translate`, {
    method: 'POST',
    headers: { Authorization: `DeepL-Auth-Key ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: [text], target_lang: 'PT-BR' }),
  });
  return r?.translations?.[0]?.text || null;
}

async function myMemory(text) {
  let out = '';
  for (const c of chunks(text)) {
    if (c === '\n') { out = out.trimEnd() + '\n'; continue; }
    if (!c) { out += '\n'; continue; }
    const r = await getJson(`https://api.mymemory.translated.net/get?langpair=en|pt-BR&q=${encodeURIComponent(c)}`);
    const t = r?.responseData?.translatedText;
    if (!t || Number(r.responseStatus) !== 200 || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(t)) return null;
    out += t + ' ';
  }
  return out.replace(/ +\n/g, '\n').trim();
}

export async function translatePt(text, env = {}) {
  if (!text) return null;
  const decoded = (s) => s && s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  if (env.DEEPL_API_KEY) {
    const t = await deepl(text, env.DEEPL_API_KEY);
    if (t) return decoded(t);
  }
  return decoded(await myMemory(text));
}

export async function bioPt({ profile, urls }, env = {}) {
  const wiki = await wikipediaPt(urls);
  if (wiki) return { bio: wiki.text, bioSource: 'wikipedia', bioUrl: wiki.url };
  const clean = cleanBio(profile);
  if (!clean) return { bio: '', bioSource: null, bioUrl: null };
  const t = await translatePt(clean, env);
  if (t) return { bio: t, bioSource: 'traducao', bioUrl: null };
  return { bio: clean, bioSource: 'discogs', bioUrl: null };
}
