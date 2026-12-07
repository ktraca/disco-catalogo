// Função serverless (Vercel): GET /api/discogs?type=collection|release|profile
import { discogsRequest } from '../server/discogs.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Método não permitido' });
    return;
  }
  const { status, body, cache } = await discogsRequest(req.query || {});
  res.setHeader('Cache-Control', cache || 'no-store');
  res.status(status).json(body);
}
