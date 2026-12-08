// Favoritos sincronizados num Redis gratuito (Upstash, ativado pelo Marketplace da Vercel).
// Sem as variáveis abaixo, responde { enabled: false } e o app guarda só no aparelho.
//   KV_REST_API_URL + KV_REST_API_TOKEN  (nomes criados pela integração da Vercel)
//   ou UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN

const KEY = 'disco:favoritos';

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

const clean = (ids) =>
  Array.isArray(ids) ? [...new Set(ids.map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 20000) : null;

export async function favoritesRequest({ method, body, headers = {} }, env = process.env) {
  const s = store(env);
  if (!s) return { status: 200, body: { enabled: false, ids: [] } };
  try {
    if (method === 'GET') {
      const raw = await redis(s, ['GET', KEY]);
      let ids = [];
      try { ids = clean(JSON.parse(raw || '[]')) || []; } catch { /* vazio */ }
      return { status: 200, body: { enabled: true, ids } };
    }
    if (method === 'PUT') {
      // só aceita chamadas do próprio app (evita outro site mexer nos favoritos)
      const site = headers['sec-fetch-site'];
      if ((site && site !== 'same-origin') || headers['x-disco-app'] !== '1') {
        return { status: 403, body: { error: 'origem não permitida' } };
      }
      const ids = clean(body?.ids);
      if (!ids) return { status: 400, body: { error: 'lista inválida' } };
      await redis(s, ['SET', KEY, JSON.stringify(ids)]);
      return { status: 200, body: { enabled: true, ids } };
    }
    return { status: 405, body: { error: 'Método não permitido' } };
  } catch (e) {
    return { status: 502, body: { error: 'Não foi possível acessar o banco de favoritos.' } };
  }
}
