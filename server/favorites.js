// Dados pessoais sincronizados num Redis gratuito (Upstash, ativado pelo Marketplace da Vercel):
//   ?key=favoritos  lista de ids de discos favoritos
//   ?key=generos    gêneros próprios { tags: { idDoDisco: [gêneros] }, custom: [gêneros criados] }
//   ?key=nichos     cor do adesivo de cada nicho { 1: '#rrggbb', … }
// Sem as variáveis abaixo, responde { enabled: false } e o app guarda só no aparelho.
//   KV_REST_API_URL + KV_REST_API_TOKEN  (nomes criados pela integração da Vercel)
//   ou UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN

function store(env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function redis(s, command) {
  const res = await fetch(s.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${s.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(5000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) throw new Error(body.error || `Erro ${res.status}`);
  return body.result;
}

const cleanIds = (ids) =>
  Array.isArray(ids) ? [...new Set(ids.map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 20000) : null;

export const cleanGenreName = (g) =>
  String(g ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('pt-BR').slice(0, 40);

const cleanNames = (arr, max) =>
  Array.isArray(arr) ? [...new Set(arr.map(cleanGenreName).filter(Boolean))].slice(0, max) : [];

function cleanGenres(v) {
  if (!v || typeof v !== 'object') return null;
  const tags = {};
  Object.entries(v.tags || {}).slice(0, 20000).forEach(([id, list]) => {
    if (!/^\d{1,12}$/.test(id)) return;
    const names = cleanNames(list, 20);
    if (names.length) tags[id] = names;
  });
  return { tags, custom: cleanNames(v.custom, 500) };
}

function cleanColors(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  return Object.fromEntries(
    Object.entries(v).filter(([n, cor]) => /^\d{1,3}$/.test(n) && /^#[0-9a-f]{6}$/i.test(cor)).slice(0, 100)
  );
}

const KEYS = {
  favoritos: { redisKey: 'disco:favoritos', empty: [], clean: cleanIds },
  generos: { redisKey: 'disco:generos', empty: { tags: {}, custom: [] }, clean: cleanGenres },
  nichos: { redisKey: 'disco:nichos', empty: {}, clean: cleanColors },
};

export async function favoritesRequest({ method, body, headers = {}, query = {} }, env = process.env) {
  const k = KEYS[query.key || 'favoritos'];
  if (!k) return { status: 400, body: { error: 'chave inválida' } };
  const s = store(env);
  // `ids` mantém compatibilidade com a versão anterior (só favoritos)
  const reply = (value, enabled) => ({ enabled, value, ...(Array.isArray(value) ? { ids: value } : {}) });
  if (!s) return { status: 200, body: reply(k.empty, false) };
  try {
    if (method === 'GET') {
      const raw = await redis(s, ['GET', k.redisKey]);
      let value = k.empty;
      try { value = k.clean(JSON.parse(raw || 'null')) || k.empty; } catch { /* vazio */ }
      return { status: 200, body: reply(value, true) };
    }
    if (method === 'PUT') {
      // só aceita chamadas do próprio app (evita outro site mexer nos dados)
      const site = headers['sec-fetch-site'];
      if ((site && site !== 'same-origin') || headers['x-disco-app'] !== '1') {
        return { status: 403, body: { error: 'origem não permitida' } };
      }
      const value = k.clean(body?.value !== undefined ? body.value : body?.ids);
      if (!value) return { status: 400, body: { error: 'dados inválidos' } };
      const json = JSON.stringify(value);
      if (json.length > 900000) return { status: 413, body: { error: 'dados grandes demais' } };
      await redis(s, ['SET', k.redisKey, json]);
      return { status: 200, body: reply(value, true) };
    }
    return { status: 405, body: { error: 'Método não permitido' } };
  } catch {
    return { status: 502, body: { error: 'Não foi possível acessar o banco de dados.' } };
  }
}
