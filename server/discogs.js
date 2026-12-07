// Proxy mínimo para a API do Discogs.
// O token fica só no servidor (variável de ambiente DISCOGS_TOKEN) e nunca chega ao navegador.
// Só três tipos de chamada são permitidos, para que o proxy não vire um acesso aberto à sua conta.

const API = 'https://api.discogs.com';
const UA = 'DiscoCatalogo/1.0 +https://github.com/ktraca/disco-catalogo';

export async function discogsRequest(query = {}, env = process.env) {
  const token = env.DISCOGS_TOKEN;
  const user = env.DISCOGS_USERNAME;
  if (!token || !user) {
    return { status: 500, body: { error: 'Configure DISCOGS_TOKEN e DISCOGS_USERNAME no ambiente do servidor.' } };
  }

  const { type, id, page } = query;
  let path;
  let cache = 'no-store';

  if (type === 'collection') {
    const p = Math.max(1, Math.min(1000, parseInt(page, 10) || 1));
    path = `/users/${encodeURIComponent(user)}/collection/folders/0/releases?per_page=100&page=${p}&sort=added&sort_order=desc`;
    cache = 'public, s-maxage=300, stale-while-revalidate=3600';
  } else if (type === 'release') {
    if (!/^\d{1,12}$/.test(String(id || ''))) return { status: 400, body: { error: 'id inválido' } };
    path = `/releases/${id}`;
    cache = 'public, s-maxage=86400, stale-while-revalidate=604800';
  } else if (type === 'profile') {
    path = `/users/${encodeURIComponent(user)}`;
    cache = 'public, s-maxage=3600';
  } else {
    return { status: 400, body: { error: 'tipo de requisição inválido' } };
  }

  let res;
  try {
    res = await fetch(API + path, {
      headers: { Authorization: `Discogs token=${token}`, 'User-Agent': UA, Accept: 'application/json' },
    });
  } catch (e) {
    return { status: 502, body: { error: 'Não foi possível falar com o Discogs.' } };
  }

  let body = await res.json().catch(() => ({ error: 'Resposta inválida do Discogs' }));
  if (!res.ok) return { status: res.status, body: { error: body.message || body.error || `Erro ${res.status}` } };

  if (type === 'profile') {
    // Devolve só o que a interface usa (o perfil autenticado inclui e-mail).
    body = {
      username: body.username,
      name: body.name,
      avatar_url: body.avatar_url,
      num_collection: body.num_collection,
    };
  }
  return { status: 200, body, cache };
}
