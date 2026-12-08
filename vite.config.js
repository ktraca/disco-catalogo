import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { discogsRequest } from './server/discogs.js';
import { favoritesRequest } from './server/favorites.js';

// Em desenvolvimento (npm run dev / preview) o mesmo proxy da Vercel roda dentro do Vite,
// lendo o token de .env.local. Assim o token nunca entra no bundle do navegador.
function discogsProxy(env) {
  const middleware = async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const { status, body, cache } = await discogsRequest(Object.fromEntries(url.searchParams), env);
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', cache || 'no-store');
    res.end(JSON.stringify(body));
  };
  const favorites = async (req, res) => {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    let body = null;
    try { body = raw ? JSON.parse(raw) : null; } catch { /* inválido */ }
    const query = Object.fromEntries(new URL(req.url, 'http://localhost').searchParams);
    const r = await favoritesRequest({ method: req.method, body, headers: req.headers, query }, env);
    res.statusCode = r.status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(r.body));
  };
  const mount = (server) => {
    server.middlewares.use('/api/discogs', middleware);
    server.middlewares.use('/api/favorites', favorites);
  };
  return { name: 'discogs-proxy', configureServer: mount, configurePreviewServer: mount };
}

export default defineConfig(({ mode }) => {
  const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
  return { plugins: [react(), discogsProxy(env)] };
});
