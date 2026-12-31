# Disco · catálogo das coleções do Discogs

App para navegar pelas coleções do Discogs no celular ou no computador: carrossel de capas em leque, visão em grade, lista de faixas de cada disco, filtro por gênero e década, busca por artista, título ou selo, e ordenação por artista, título, ano ou data de entrada na coleção.

Dá para ver a coleção de cada pessoa separada ou **todas juntas**: toque nas fotos no canto superior direito para escolher. Discos repetidos aparecem uma vez só, com "Na coleção de Alfredo e Maria" nos detalhes.

## Publicar na Vercel (sem terminal)

1. Entre em <https://vercel.com> com a sua conta do GitHub.
2. Clique em **Add New… → Project**, escolha o repositório **disco-catalogo** e clique em **Import**.
3. Antes de clicar em Deploy, abra **Environment Variables** e crie:

   | Name | Value |
   | --- | --- |
   | `DISCOGS_TOKEN` | o seu token do Discogs |
   | `DISCOGS_USERNAME` | `alfredohdutra,masequetto` |

4. Clique em **Deploy**. Em um minuto a Vercel mostra o endereço do app.
5. No celular, abra o endereço e use **Compartilhar → Adicionar à Tela de Início** para ter um ícone como se fosse um app.

Para trocar algo depois (token novo, outra pessoa): na Vercel, **Settings → Environment Variables**, edite o valor e depois vá em **Deployments → ⋯ → Redeploy**.

### Se a coleção de alguém for privada

O seu token só lê coleções **públicas** de outras pessoas. Se aparecer "Esta coleção é privada":

- **Opção simples:** no Discogs da outra pessoa, vá em **Settings → Privacy** e deixe a coleção pública.
- **Ou** gere um token na conta dela (<https://www.discogs.com/settings/developers>, botão "Generate new token") e crie na Vercel mais uma variável: `DISCOGS_TOKEN_MASEQUETTO` com esse token. O nome é sempre `DISCOGS_TOKEN_` + o usuário em maiúsculas.

O token é gerado em <https://www.discogs.com/settings/developers>. Se ele vazar, gere outro (o antigo para de funcionar) e atualize a variável na Vercel.

## Favoritos e gêneros

Os favoritos e os gêneros que você escolhe valem para a casa toda (um disco favoritado aparece como favorito em qualquer coleção ativa).

Sem configuração, ficam guardados só no aparelho em que foram marcados. Para **sincronizar entre todos os aparelhos**, ative um banco gratuito na Vercel (uma vez só, uns 4 cliques):

1. Na Vercel, abra o projeto **disco-catalogo** e clique na aba **Storage**.
2. Clique em **Create Database** (ou "Connect Database"), escolha **Upstash** → **Redis** e clique em **Continue**.
3. Escolha o plano **Free**, a região mais próxima (ex.: São Paulo, se houver) e confirme. Na tela seguinte, deixe marcado o projeto **disco-catalogo** em todos os ambientes e clique em **Connect**.
4. Vá em **Deployments → ⋯ (no deploy mais recente) → Redeploy**.

Pronto. Na primeira vez que você abrir o app, os favoritos e gêneros que já estavam no aparelho são enviados para o banco; depois disso, todos os aparelhos veem os mesmos dados. A Vercel cria sozinha as variáveis `KV_REST_API_URL` e `KV_REST_API_TOKEN`, não precisa copiar nada.

## Tocar as músicas (Spotify)

Na tela do disco, cada faixa encontrada no Spotify ganha um botão ▶ e o player do Spotify aparece no rodapé do app. Para ativar (uma vez só):

1. Entre em <https://developer.spotify.com/dashboard> com a sua conta do Spotify (o Spotify exige conta **Premium** para criar apps).
2. Clique em **Create app**. Preencha *App name* (ex.: Disco) e *App description* (ex.: catálogo de discos). Em *Redirect URIs* coloque o endereço do app na Vercel (ex.: `https://disco-catalogo.vercel.app`) e clique em **Add**. Marque **Web API**, aceite os termos e clique em **Save**.
3. No app criado, abra **Settings**: copie o **Client ID** e, em **View client secret**, copie o **Client secret**.
4. Na Vercel, **Settings → Environment Variables**, crie `SPOTIFY_CLIENT_ID` e `SPOTIFY_CLIENT_SECRET` com esses valores e faça **Redeploy**.

Para ouvir as faixas inteiras, deixe o Spotify logado no navegador do aparelho (abra <https://open.spotify.com> e entre na sua conta Premium). Sem login, o player toca prévias de 30 segundos. Se um disco não estiver no Spotify, o app avisa e não mostra os botões.

## Biografias em português

As biografias dos artistas aparecem em português do Brasil, sem nenhuma configuração:

1. Quando o Discogs tem link para a Wikipédia do artista, o app mostra o resumo do artigo da **Wikipédia em português**.
2. Quando não tem, o texto do Discogs é **traduzido automaticamente** (serviço gratuito MyMemory).
3. Se a tradução falhar (o serviço gratuito tem limite diário), aparece o texto original e o app tenta de novo mais tarde.

Opcional, para traduções melhores: crie uma conta gratuita na [DeepL](https://www.deepl.com/pro-api), copie a chave e crie na Vercel a variável `DEEPL_API_KEY`.

## Como funciona (parte técnica)

- **Front-end:** React + Vite (`src/`).
- **Proxy do Discogs:** `server/discogs.js`. O navegador só chama `/api/discogs`; o proxy adiciona o token e repassa para `api.discogs.com`. **Os tokens nunca vão para o navegador nem para o repositório.** Ele só aceita: lista de usuários, coleção de um usuário configurado, um lançamento (`/releases/:id`), um artista (`/artists/:id`, foto e biografia) e o perfil (sem e-mail).
- Fotos e biografias dos artistas são buscadas aos poucos, conforme os cards aparecem na tela (o Discogs permite cerca de 60 consultas por minuto), e ficam guardadas no navegador por 30 dias. Na primeira visita à página de Artistas as fotos vão aparecendo em sequência.
  - Na Vercel roda como função serverless (`api/discogs.js`); no computador, dentro do Vite (`vite.config.js`).
- As coleções ficam em cache no navegador por 30 minutos e as listas de faixas ficam em cache permanente. Para buscar discos novos na hora: toque nas fotos → **Atualizar com o Discogs**.

### Rodar no computador

Requer Node 18+.

```bash
npm install
cp .env.example .env.local   # edite e cole o seu token
npm run dev                  # http://localhost:5173
```

## Uso

| Ação | Como |
| --- | --- |
| Ver os artistas | Toque em **Artistas** no topo. Cada card tem a foto e os discos; toque no card para ver a biografia e todos os discos do artista |
| Ir para um artista a partir de um disco | Toque no nome do artista abaixo da capa ou na tela de faixas |
| Escolher coleção (cada um ou todas) | Toque nas fotos no canto superior direito |
| Navegar | Deslize as capas, use as setas do teclado ou toque nos pontos |
| Ver faixas | Toque na capa da frente ou no título |
| Classificar gêneros | Na tela do disco, toque em **classificar gêneros** (ou **editar**), escolha na nuvem ou crie um gênero novo e toque em **Salvar** |
| Filtrar por gênero | Chips no topo mostram os **seus** gêneros (os do Discogs são ignorados); **sem gênero** lista o que falta classificar |
| Ordenar / filtrar por década | Botão ⇅ ao lado dos chips |
| Buscar | Botão redondo no canto inferior |
| Favoritar um disco | Toque na estrela no canto da capa, na tela do disco |
| Editar vários de uma vez | Segure um disco (catálogo ou página do artista) por um instante, toque nos outros e use o cabeçalho: ⭐ favorita (ou desfavorita) todos, **Gêneros** aplica gêneros a todos |
| Ver só os favoritos | Chip **favoritos**, logo depois de "todos" |
| Trocar de filtro na grade | Arraste o dedo para os lados sobre a grade |
| Próximo / anterior disco | Na tela do disco, arraste para os lados (segue a ordem da lista de onde você abriu: filtro atual, artista etc.) |
| Tocar uma música | Na tela do disco, toque no ▶ ao lado da faixa (ou em **Tocar o disco no Spotify**) |
| Grade ↔ carrossel | Botão de quadradinhos no topo |

## Localizar (onde está cada disco)

A página **Localizar** (no menu do título, no topo) mostra as duas coleções na estante, organizadas pelos quatro nichos e na ordem da planilha "Distribuição dos discos por nicho", em carrossel ou em grade (o mesmo botão da aba Discos troca a visualização). A busca diz em qual nicho e posição está um disco, e na tela de cada disco aparece o nicho dele; tocar nele abre a estante já naquele disco.

Cada nicho tem uma **bolinha de cor**, a mesma do adesivo colado na estante e nos discos. Ela aparece ao lado do nome do nicho e no canto superior esquerdo de todas as capas. Para mudar, toque em **cores** na página Localizar (ou no nome do nicho), escolha o nicho e a cor. As cores são sincronizadas junto com os favoritos.

Os nichos ficam em `src/nichos.js`, copiados da planilha. Se a estante mudar, edite a lista ali na mesma ordem. Discos do Discogs que não estão na planilha aparecem em "fora da planilha".
