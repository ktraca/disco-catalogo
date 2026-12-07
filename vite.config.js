import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { discogsRequest } from './server/discogs.js';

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
  return {
    name: 'discogs-proxy',
    configureServer(server) { server.middlewares.use('/api/discogs', middleware); },
    configurePreviewServer(server) { server.middlewares.use('/api/discogs', middleware); },
  };
}

export default defineConfig(({ mode }) => {
  const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
  return { plugins: [react(), discogsProxy(env)] };
});
