// Proxy mínimo para a API do Discogs.
// Os tokens ficam só no servidor (variáveis de ambiente) e nunca chegam ao navegador.
// Só alguns tipos de chamada são permitidos, e só para os usuários configurados,
// para que o proxy não vire um acesso aberto às contas.
//
// Variáveis:
//   DISCOGS_USERNAME   um ou mais usuários separados por vírgula: "alfredohdutra,usuario2"
//   DISCOGS_TOKEN      token usado para todos (basta se as outras coleções forem públicas)
//   DISCOGS_TOKEN_<USUARIO>  opcional: token do próprio dono, para coleções privadas
//                            (ex.: DISCOGS_TOKEN_USUARIO2; letras maiúsculas, símbolos viram _)

import { bioPt } from './bio.js';
import { spotifyLookup } from './spotify.js';

const API = 'https://api.discogs.com';
const UA = 'DiscoCatalogo/1.1 +https://github.com/ktraca/disco-catalogo';

export function usersFrom(env) {
  return String(env.DISCOGS_USERNAME || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

const envKey = (user) => 'DISCOGS_TOKEN_' + user.toUpperCase().replace(/[^A-Z0-9]/g, '_');
const tokenFor = (user, env) => (user && env[envKey(user)]) || env.DISCOGS_TOKEN;

async function call(path, token) {
  let res;
  try {
    res = await fetch(API + path, {
      headers: { Authorization: `Discogs token=${token}`, 'User-Agent': UA, Accept: 'application/json' },
    });
  } catch {
    return { status: 502, body: { error: 'Não foi possível falar com o Discogs.' } };
  }
  const body = await res.json().catch(() => ({ error: 'Resposta inválida do Discogs' }));
  if (!res.ok) {
    let error = body.message || body.error || `Erro ${res.status}`;
    if (res.status === 403) error = 'Esta coleção é privada. Configure o token do dono dela (veja o README).';
    if (res.status === 401) error = 'Token do Discogs inválido. Confira as variáveis de ambiente.';
    return { status: res.status, body: { error } };
  }
  return { status: 200, body };
}

export async function discogsRequest(query = {}, env = process.env) {
  const users = usersFrom(env);
  if (!env.DISCOGS_TOKEN || users.length === 0) {
    return { status: 500, body: { error: 'Configure DISCOGS_TOKEN e DISCOGS_USERNAME no ambiente do servidor.' } };
  }

  const { type, id, page } = query;
  // usuário pedido precisa estar na lista configurada; sem usuário, usa o primeiro
  const user = query.user ? users.find((u) => u.toLowerCase() === String(query.user).toLowerCase()) : users[0];
  if (query.user && !user) return { status: 404, body: { error: 'usuário não configurado' } };

  if (type === 'spotify') return spotifyLookup(query, env);

  if (type === 'users') {
    return { status: 200, body: { users }, cache: 'public, s-maxage=60' };
  }

  if (type === 'collection') {
    const p = Math.max(1, Math.min(1000, parseInt(page, 10) || 1));
    const r = await call(
      `/users/${encodeURIComponent(user)}/collection/folders/0/releases?per_page=100&page=${p}&sort=added&sort_order=desc`,
      tokenFor(user, env)
    );
    return { ...r, cache: 'public, s-maxage=300, stale-while-revalidate=3600' };
  }

  if (type === 'release') {
    if (!/^\d{1,12}$/.test(String(id || ''))) return { status: 400, body: { error: 'id inválido' } };
    const r = await call(`/releases/${id}`, env.DISCOGS_TOKEN);
    return { ...r, cache: 'public, s-maxage=86400, stale-while-revalidate=604800' };
  }

  if (type === 'artist') {
    if (!/^\d{1,12}$/.test(String(id || ''))) return { status: 400, body: { error: 'id inválido' } };
    const r = await call(`/artists/${id}`, env.DISCOGS_TOKEN);
    if (r.status !== 200) return r;
    const b = r.body;
    const img = (b.images || []).find((i) => i.type === 'primary') || (b.images || [])[0];
    const pt = await bioPt({ profile: b.profile, urls: b.urls }, env);
    return {
      status: 200,
      body: {
        id: b.id,
        name: b.name,
        realname: b.realname || null,
        profile: b.profile || '',
        ...pt,
        image: img?.uri || null,
        thumb: img?.uri150 || null,
        uri: b.uri || `https://www.discogs.com/artist/${b.id}`,
      },
      // tradução falhou: guarda pouco tempo para tentar de novo logo
      cache: pt.bioSource === 'discogs' ? 'public, s-maxage=3600' : 'public, s-maxage=604800, stale-while-revalidate=2592000',
    };
  }

  if (type === 'profile') {
    const r = await call(`/users/${encodeURIComponent(user)}`, tokenFor(user, env));
    if (r.status !== 200) return r;
    // Devolve só o que a interface usa (o perfil autenticado inclui e-mail).
    const b = r.body;
    return {
      status: 200,
      body: { username: b.username, name: b.name, avatar_url: b.avatar_url, num_collection: b.num_collection },
      cache: 'public, s-maxage=3600',
    };
  }

  return { status: 400, body: { error: 'tipo de requisição inválido' } };
}
