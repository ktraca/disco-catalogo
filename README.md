# Disco · catálogo da coleção do Discogs

App web (mobile-first) para navegar pela coleção do Discogs: carrossel de capas em leque com gesto de deslizar, visão em grade, lista de faixas de cada disco, filtro por gênero e década, busca por artista/título/selo e ordenação por artista, título, ano ou data de entrada na coleção.

## Como funciona

- **Front-end:** React + Vite (`src/`).
- **Proxy do Discogs:** `server/discogs.js`. O navegador só chama `/api/discogs`; o proxy adiciona o token e repassa para `api.discogs.com`. **O token nunca vai para o navegador nem para o repositório.**
  - Em desenvolvimento o proxy roda dentro do Vite (`vite.config.js`).
  - Em produção roda como função serverless da Vercel (`api/discogs.js`).
  - O proxy só aceita três chamadas: a coleção do usuário configurado, um lançamento (`/releases/:id`) e o perfil (sem e-mail).
- A coleção fica em cache no navegador por 30 minutos e as listas de faixas ficam em cache permanente. Toque no avatar para forçar a atualização da coleção.

## Rodar no seu computador

Requer Node 18+.

```bash
git clone https://github.com/ktraca/disco-catalogo.git
cd disco-catalogo
npm install
cp .env.example .env.local   # edite e cole o seu token
npm run dev                  # abre em http://localhost:5173
```

`.env.local`:

```
DISCOGS_TOKEN=seu_token_pessoal
DISCOGS_USERNAME=alfredohdutra
```

O token pessoal é gerado em <https://www.discogs.com/settings/developers>. O `.env.local` está no `.gitignore`.

## Publicar na Vercel

1. Em <https://vercel.com/new>, importe este repositório (o `vercel.json` já configura o build).
2. Em **Settings → Environment Variables**, crie `DISCOGS_TOKEN` e `DISCOGS_USERNAME`.
3. Faça o deploy. Abra o endereço no celular e use "Adicionar à tela inicial" se quiser.

## Uso

| Ação | Como |
| --- | --- |
| Navegar | Deslize as capas, use as setas do teclado ou toque nos pontos |
| Ver faixas | Toque na capa da frente ou no título |
| Filtrar por gênero | Chips no topo (também dá para tocar num gênero/estilo dentro do disco) |
| Ordenar / filtrar por década | Botão ⇅ ao lado dos chips |
| Todos os discos de um artista | Toque no nome do artista abaixo da capa |
| Buscar | Botão redondo no canto inferior |
| Grade ↔ carrossel | Botão ao lado do avatar |

## Segurança do token

Se o token aparecer em algum lugar público, gere um novo em <https://www.discogs.com/settings/developers> (o antigo deixa de funcionar) e atualize a variável de ambiente.
