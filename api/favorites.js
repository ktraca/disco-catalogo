// Função serverless (Vercel): GET/PUT /api/favorites
import { favoritesRequest } from '../server/favorites.js';

export default async function handler(req, res) {
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  const r = await favoritesRequest({ method: req.method, body, headers: req.headers, query: req.query || {} });
  res.setHeader('Cache-Control', 'no-store');
  res.status(r.status).json(r.body);
}
