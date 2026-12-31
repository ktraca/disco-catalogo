import { useEffect, useMemo, useRef, useState } from 'react';
import { loadCollection, loadProfile, loadUsers } from './api.js';
import Carousel from './components/Carousel.jsx';
import Dots from './components/Dots.jsx';
import Grid from './components/Grid.jsx';
import Detail from './components/Detail.jsx';
import SortSheet, { SORTS } from './components/SortSheet.jsx';
import PeopleSheet from './components/PeopleSheet.jsx';
import Artists, { groupByArtist } from './components/Artists.jsx';
import ArtistPage from './components/ArtistPage.jsx';
import Localizar from './components/Localizar.jsx';
import PageMenu from './components/PageMenu.jsx';
import { placeOnShelf } from './nichos.js';
import { NichoCoresProvider, useNichoCores } from './nichoCores.jsx';
import CoresSheet from './components/CoresSheet.jsx';

// rotas simples pelo endereço: #/artistas, #/artistas/<id> e #/localizar
const extraGenreEarly = (genre, counts) => !['todos', 'favoritos', 'sem-genero'].includes(genre) && !counts.has(genre);

function parseRoute(hash = window.location.hash) {
  if (/^#\/localizar/.test(hash)) return { page: 'find', artist: null };
  const m = /^#\/artistas(?:\/(\d+))?/.exec(hash);
  return m ? { page: 'artists', artist: m[1] ? Number(m[1]) : null } : { page: 'discs', artist: null };
}
import { IconCards, IconClose, IconDisc, IconGrid, IconSearch, IconSort, IconStar } from './icons.jsx';
import { useFavorites } from './favorites.js';
import { useNavStack } from './nav.js';
import { useSwipe } from './useSwipe.js';
import { useMyGenres } from './myGenres.js';
import GenreSheet from './components/GenreSheet.jsx';
import SpotifyPlayer from './components/SpotifyPlayer.jsx';

const collator = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });
const stripArticle = (s) => s.replace(/^(the|a|an|os|as|o|el|la|los|las|le|les)\s+/i, '');
const norm = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function readPrefs() {
  try { return JSON.parse(localStorage.getItem('disco:prefs') || '{}'); } catch { return {}; }
}

export default function App() {
  const prefs = useRef(readPrefs()).current;
  const [users, setUsers] = useState(null);
  const [collections, setCollections] = useState({}); // usuário -> itens | { error }
  const [profiles, setProfiles] = useState({});
  const [error, setError] = useState(null);
  const [who, setWho] = useState(prefs.who || 'todos');
  const [view, setView] = useState(prefs.view || 'carousel');
  const [sort, setSort] = useState(prefs.sort || 'added');
  const [genre, setGenre] = useState('todos');
  const [decade, setDecade] = useState(null);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const searchRef = useRef(null);
  const { favs, toggle: toggleFav, save: saveFavs, sync: favSync } = useFavorites();
  const [selecting, setSelecting] = useState(null); // Set com a marcação em andamento
  const [route, setRoute] = useState(parseRoute);
  // página Localizar: nicho escolhido, busca e posição no carrossel
  const [locNicho, setLocNicho] = useState('todos');
  const [locQuery, setLocQuery] = useState('');
  const [locIndex, setLocIndex] = useState(0);
  const [locFocus, setLocFocus] = useState(null);
  const nav = useNavStack();
  // música tocando pelo Spotify (player fica no rodapé, por cima de todas as telas)
  const [playing, setPlaying] = useState(null);
  const [playState, setPlayState] = useState({ paused: true });
  const [toggleN, setToggleN] = useState(0);
  const playTrack = (t) => {
    if (playing?.uri === t.uri) setToggleN((n) => n + 1);
    else { setPlaying(t); setPlayState({ paused: false }); }
  };
  const myGenres = useMyGenres();
  const { corDe, setCor } = useNichoCores();
  const tagsOf = myGenres.tagsOf;
  const top = nav.stack[nav.stack.length - 1];
  const sheetOpen = top?.type === 'sort';
  const peopleOpen = top?.type === 'people';
  const setSheetOpen = (v) => (v ? nav.push({ type: 'sort' }) : nav.closeType('sort'));
  const setPeopleOpen = (v) => (v ? nav.push({ type: 'people' }) : nav.closeType('people'));
  // a tela do disco guarda a lista de onde veio, para arrastar para o anterior/próximo nessa ordem
  const setOpen = (item, from) => (item ? nav.push({ type: 'detail', item, list: from || listRef.current }) : nav.closeType('detail'));
  const inSelect = nav.stack.some((e) => e.type === 'select');
  // abas (Disco / Artistas) não entram no histórico: trocar de aba não é "voltar"
  const setTab = (hash) => {
    setRoute(parseRoute(hash));
    nav.reset(() => window.history.replaceState(window.history.state, '', hash));
  };


  const load = (force, list = users) => {
    setError(null);
    if (force) setCollections({});
    list.forEach((u) =>
      loadCollection(u, { force })
        .then((its) => setCollections((c) => ({ ...c, [u]: its })))
        .catch((e) => setCollections((c) => ({ ...c, [u]: { error: e.message } })))
    );
  };
  useEffect(() => {
    loadUsers()
      .then((list) => {
        setUsers(list);
        load(false, list);
        list.forEach((u) => loadProfile(u).then((p) => setProfiles((all) => ({ ...all, [u]: p }))));
      })
      .catch((e) => setError(e.message));
  }, []);
  useEffect(() => { localStorage.setItem('disco:prefs', JSON.stringify({ view, sort, who })); }, [view, sort, who]);

  const nameOf = (u) => profiles[u]?.name?.split(' ')[0] || u;
  const multi = (users?.length || 0) > 1;
  const active = !users ? [] : who !== 'todos' && users.includes(who) ? [who] : users;
  const failed = active.filter((u) => collections[u]?.error);
  const ready = users && active.every((u) => collections[u]);

  // junta as coleções escolhidas; disco repetido aparece uma vez, com os dois donos
  const items = useMemo(() => {
    if (!ready) return null;
    const byId = new Map();
    active.forEach((u) => {
      const its = collections[u];
      if (!Array.isArray(its)) return;
      its.forEach((it) => {
        const prev = byId.get(it.id);
        if (prev) { if (!prev.owners.includes(u)) prev.owners.push(u); }
        else byId.set(it.id, { ...it, owners: [u] });
      });
    });
    return [...byId.values()];
  }, [collections, ready, who, users]);
  // Localizar: a estante tem as duas coleções, não importa quem está escolhido no topo
  const allReady = users && users.every((u) => collections[u]);
  const shelf = useMemo(() => {
    if (!allReady) return null;
    const byId = new Map();
    users.forEach((u) => {
      const its = collections[u];
      if (!Array.isArray(its)) return;
      its.forEach((it) => {
        const prev = byId.get(it.id);
        if (prev) { if (!prev.owners.includes(u)) prev.owners.push(u); }
        else byId.set(it.id, { ...it, owners: [u] });
      });
    });
    const isAlfredo = (u) => /alfredo/i.test(`${u} ${profiles[u]?.name || ''}`);
    return placeOnShelf([...byId.values()], isAlfredo);
  }, [collections, allReady, users, profiles]);
  const shownError = error || (ready && failed.length === active.length ? collections[failed[0]].error : null);
  useEffect(() => { if (searchOpen) searchRef.current?.focus(); }, [searchOpen]);

  // seus gêneros (não os do Discogs), ordenados por quantidade de discos nos acervos ativos
  const genreCounts = useMemo(() => {
    const c = new Map();
    (items || []).forEach((it) => tagsOf(it.id).forEach((g) => c.set(g, (c.get(g) || 0) + 1)));
    return c;
  }, [items, tagsOf]);
  const genres = useMemo(
    () => [...genreCounts.entries()].sort((a, b) => b[1] - a[1] || collator.compare(a[0], b[0])),
    [genreCounts]
  );
  const untagged = (items || []).filter((it) => tagsOf(it.id).length === 0).length;

  const decades = useMemo(() => {
    const c = new Map();
    (items || []).forEach((it) => {
      const d = it.year ? Math.floor(it.year / 10) * 10 : 0;
      c.set(d, (c.get(d) || 0) + 1);
    });
    return [...c.entries()].sort((a, b) => (a[0] || 9999) - (b[0] || 9999));
  }, [items]);

  const list = useMemo(() => {
    if (!items) return [];
    const q = norm(query.trim());
    let out = items.filter((it) => {
      if (genre === 'favoritos') { if (!favs.has(it.id)) return false; }
      else if (genre === 'sem-genero') { if (tagsOf(it.id).length) return false; }
      else if (genre !== 'todos' && !tagsOf(it.id).includes(genre)) return false;
      if (decade != null && (it.year ? Math.floor(it.year / 10) * 10 : 0) !== decade) return false;
      if (q && !norm(`${it.title} ${it.artist} ${it.label || ''} ${it.year || ''} ${tagsOf(it.id).join(' ')}`).includes(q)) return false;
      return true;
    });
    const by = {
      added: (a, b) => (b.added || '').localeCompare(a.added || ''),
      artist: (a, b) => collator.compare(stripArticle(a.artist), stripArticle(b.artist)) || (a.year || 0) - (b.year || 0),
      title: (a, b) => collator.compare(stripArticle(a.title), stripArticle(b.title)),
      'year-desc': (a, b) => (b.year || 0) - (a.year || 0) || collator.compare(a.artist, b.artist),
      'year-asc': (a, b) => (a.year || 9999) - (b.year || 9999) || collator.compare(a.artist, b.artist),
    }[sort];
    return [...out].sort(by);
  }, [items, genre, decade, query, sort, favs, tagsOf]);

  useEffect(() => { setIndex(0); }, [genre, decade, query, sort, who]);
  // grade: arrastar para os lados troca de filtro, na ordem dos chips
  const filterOrder = [
    'todos', 'favoritos', ...(extraGenreEarly(genre, genreCounts) ? [genre] : []),
    ...genres.map(([g]) => g), ...(untagged > 0 ? ['sem-genero'] : []),
  ];
  const contentRef = useRef(null);
  const [gridAnim, setGridAnim] = useState(null);
  const stepFilter = (d) => {
    const i = filterOrder.indexOf(genre);
    const next = filterOrder[i + d];
    if (!next) return;
    setGridAnim(d > 0 ? 'next' : 'prev');
    setGenre(next);
    contentRef.current?.scrollTo({ top: 0 });
  };
  useSwipe(contentRef, {
    enabled: view === 'grid' && route.page === 'discs' && !!items,
    onLeft: () => !selActive && stepFilter(1),
    onRight: () => !selActive && stepFilter(-1),
  });
  useEffect(() => {
    document.querySelector(`.chips [data-genre="${CSS.escape(genre)}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [genre]);

  const listRef = useRef(list);
  listRef.current = list;
  const current = list[Math.min(index, list.length - 1)];

  const pickGenre = (g) => { setGenre(g); setTab('#/'); };
  const groups = useMemo(() => groupByArtist(items), [items]);
  const openArtist = (id) => nav.push({ type: 'artist', id });
  const whereLabel = !multi ? 'na coleção' : who === 'todos' ? 'nos acervos ativos' : `na coleção de ${nameOf(who)}`;
  const onArtists = route.page === 'artists';
  const onFind = route.page === 'find';
  const onDiscs = !onArtists && !onFind;
  // da tela do disco para a estante: abre Localizar no nicho dele, já com o disco na frente
  const locate = (row) => {
    setLocQuery('');
    setLocNicho(row.nicho);
    setLocIndex(row.ordem - 1);
    setLocFocus(`estante-${row.nicho}-${row.ordem}`);
    setTab('#/localizar');
  };
  const filterArtist = (a) => { setQuery(a); setSearchOpen(true); };

  const extraGenre = !['todos', 'favoritos', 'sem-genero'].includes(genre) && !genres.some(([g]) => g === genre);
  const favCount = (items || []).filter((it) => favs.has(it.id)).length;

  // marcação em lote: começa com os favoritos atuais e já marca o disco que foi segurado
  // modo de seleção (segurar um disco): escolhe vários e aplica favoritos ou gêneros de uma vez
  const startSelecting = (item) => {
    setSearchOpen(false);
    setSelecting(new Set(item ? [item.id] : []));
    if (!inSelect) nav.push({ type: 'select' });
  };
  const toggleDraft = (item) =>
    setSelecting((cur) => {
      const next = new Set(cur);
      next.has(item.id) ? next.delete(item.id) : next.add(item.id);
      return next;
    });
  const finishSelecting = () => { setSelecting(null); nav.closeType('select'); };
  const selActive = inSelect && selecting;
  const selCount = selActive ? selecting.size : 0;
  const selAllFav = selActive && selCount > 0 && [...selecting].every((id) => favs.has(id));
  const applyFavorites = () => {
    const next = new Set(favs);
    selecting.forEach((id) => (selAllFav ? next.delete(id) : next.add(id)));
    saveFavs(next);
    finishSelecting();
  };
  const openBatchGenres = () => selCount > 0 && nav.push({ type: 'genres', batch: [...selecting] });
  const activeFilters = (decade != null ? 1 : 0) + (sort !== 'added' ? 1 : 0);

  return (
    <NichoCoresProvider corDe={corDe} byId={shelf?.byId}>
    <div className="app-bg">
      <main className={`phone ${playing ? 'has-player' : ''}`}>
        <header className="top">
          <div>
            <PageMenu page={onFind ? 'find' : onArtists ? 'artists' : 'discs'} onGo={setTab} />
            <p className="count">
              {!items ? 'carregando…' : onFind ? (shelf ? `${shelf.rows.length} discos em 4 nichos` : 'carregando…') : onArtists ? `${groups.size} ${groups.size === 1 ? 'artista' : 'artistas'}` : `${list.length} ${list.length === 1 ? 'item' : 'itens'}`}
              {items && onDiscs && list.length !== items.length ? ` de ${items.length}` : ''}
              {multi && !onFind && <span className="count-who"> · {who === 'todos' ? 'juntas' : nameOf(who)}</span>}
            </p>
          </div>
          <div className="top-actions">
            {!onArtists && <button
              className="icon-btn"
              onClick={() => setView(view === 'carousel' ? 'grid' : 'carousel')}
              aria-label={view === 'carousel' ? 'Ver em grade' : 'Ver em carrossel'}
              title={view === 'carousel' ? 'Ver em grade' : 'Ver em carrossel'}
            >
              {view === 'carousel' ? <IconGrid /> : <IconCards />}
            </button>}
            <button
              className={`avatars ${active.length > 1 ? 'is-stack' : ''}`}
              onClick={() => setPeopleOpen(true)}
              title={multi ? 'Escolher coleção' : 'Atualizar coleção'}
              aria-label={multi ? 'Escolher coleção' : 'Atualizar coleção'}
            >
              {(active.length ? active : [null]).slice(0, 3).map((u, i) => (
                <span className="avatar" key={u || i}>
                  {profiles[u]?.avatar_url ? <img src={profiles[u].avatar_url} alt="" referrerPolicy="no-referrer" /> : <IconDisc size={22} />}
                </span>
              ))}
            </button>
          </div>
        </header>

        {onArtists && (
          <section className="content content--artists">
            {!items && !shownError && (
              <div className="state">
                <div className="spinner"><IconDisc size={56} /></div>
                <p className="muted">Buscando seus discos no Discogs…</p>
              </div>
            )}
            {shownError && <div className="state"><p>Não foi possível carregar a coleção.</p><p className="muted">{shownError}</p></div>}
            {items && <Artists groups={groups} onOpenArtist={openArtist} onOpenRelease={setOpen} />}
          </section>
        )}

        {onFind && (
          <>
            {!shelf && !shownError && (
              <section className="content"><div className="state">
                <div className="spinner"><IconDisc size={56} /></div>
                <p className="muted">Buscando os discos das duas coleções…</p>
              </div></section>
            )}
            {!shelf && shownError && <section className="content"><div className="state"><p>Não foi possível carregar a coleção.</p><p className="muted">{shownError}</p></div></section>}
            {shelf && (
              <Localizar
                shelf={shelf}
                view={view}
                nicho={locNicho}
                setNicho={(n) => { setLocNicho(n); setLocIndex(0); setLocFocus(null); }}
                query={locQuery}
                setQuery={(q) => { setLocQuery(q); setLocIndex(0); setLocFocus(null); }}
                focus={locFocus}
                index={locIndex}
                setIndex={setLocIndex}
                onEditCores={(nicho) => nav.push({ type: 'cores', nicho })}
                onOpen={setOpen}
                favs={favs}
              />
            )}
          </>
        )}

        {onDiscs && <>
        {searchOpen && (
          <div className="search">
            <IconSearch />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar artista, disco, selo, ano…"
              onKeyDown={(e) => e.key === 'Escape' && (setQuery(''), setSearchOpen(false))}
            />
            {query && <button className="search-clear" onClick={() => setQuery('')} aria-label="Limpar"><IconClose /></button>}
          </div>
        )}

        <nav className="chips" aria-label="Gêneros">
          <button className={`icon-btn sort-btn ${activeFilters ? 'has-badge' : ''}`} onClick={() => setSheetOpen(true)} aria-label="Ordenar" title={SORTS.find((s) => s.id === sort)?.label}>
            <IconSort />
          </button>
          <button data-genre="todos" className={`chip ${genre === 'todos' ? 'is-on' : ''}`} onClick={() => setGenre('todos')}>todos</button>
          <button data-genre="favoritos" className={`chip chip--fav ${genre === 'favoritos' ? 'is-on' : ''}`} onClick={() => setGenre('favoritos')} title={`${favCount} favoritos`}>
            <IconStar filled={genre === 'favoritos' || favCount > 0} size={14} /> favoritos
          </button>
          {extraGenre && <button data-genre={genre} className="chip is-on">{genre}</button>}
          {genres.map(([g, n]) => (
            <button key={g} data-genre={g} className={`chip ${genre === g ? 'is-on' : ''}`} onClick={() => setGenre(g)} title={`${n} discos`}>
              {g}
            </button>
          ))}
          {items && untagged > 0 && (
            <button data-genre="sem-genero" className={`chip chip--muted ${genre === 'sem-genero' ? 'is-on' : ''}`} onClick={() => setGenre('sem-genero')} title="Discos que você ainda não classificou">
              sem gênero <span className="chip-n">{untagged}</span>
            </button>
          )}
        </nav>

        {favSync === 'erro' && !selActive && <p className="select-hint sync-err">Não consegui sincronizar os favoritos agora; eles ficaram salvos neste aparelho.</p>}

        <section ref={contentRef} className={`content content--${selActive ? 'grid' : view}`}>
          {items && failed.length > 0 && !shownError && (
            <p className="banner">Não consegui carregar a coleção de {failed.map(nameOf).join(' e ')}: {collections[failed[0]].error}</p>
          )}
          {shownError && (
            <div className="state">
              <IconDisc size={48} />
              <p>Não foi possível carregar a coleção.</p>
              <p className="muted">{shownError}</p>
              <button className="pill" onClick={() => load(true)}>Tentar de novo</button>
            </div>
          )}
          {!shownError && !items && (
            <div className="state">
              <div className="spinner"><IconDisc size={56} /></div>
              <p className="muted">Buscando seus discos no Discogs…</p>
            </div>
          )}
          {items && list.length === 0 && genre === 'favoritos' && !query && decade == null && (
            <div className="state">
              <IconStar size={44} />
              <p>Você ainda não tem favoritos.</p>
              <p className="muted">Segure uma capa no catálogo para marcar vários de uma vez, ou toque na estrela na tela do disco.</p>
            </div>
          )}
          {items && list.length === 0 && !(genre === 'favoritos' && !query && decade == null) && (
            <div className="state">
              <IconDisc size={48} />
              <p>Nenhum disco com esses filtros.</p>
              <button className="pill" onClick={() => { setGenre('todos'); setDecade(null); setQuery(''); }}>Limpar filtros</button>
            </div>
          )}

          {items && list.length > 0 && view === 'carousel' && !selActive && current && (
            <>
              <Carousel items={list} index={Math.min(index, list.length - 1)} setIndex={setIndex} onOpen={setOpen} favs={favs} onLongPress={startSelecting} />
              <p className="hint">Deslize · toque para ver as faixas · segure para editar em lote</p>
              <button className="now" onClick={() => setOpen(current)}>
                <h2 className="display">{current.title}</h2>
              </button>
              <button
                className="artist-name now-artist"
                onClick={() => {
                  const a = current.artists?.find((x) => groups.has(x.id));
                  a ? openArtist(a.id) : filterArtist(current.artist);
                }}
                title="Ver página do artista"
              >
                {current.artist}
              </button>
              <p className="now-meta">{current.year || ''}</p>
              <Dots count={list.length} index={Math.min(index, list.length - 1)} setIndex={setIndex} />
            </>
          )}
          {items && list.length > 0 && (view === 'grid' || selActive) && (
            <Grid key={selActive ? 'sel' : genre} className={gridAnim ? `slide-${gridAnim}` : ''} items={list} onOpen={setOpen} favs={favs} selecting={selActive || null} onToggleSelect={toggleDraft} onLongPress={startSelecting} />
          )}
        </section>

        {!selActive && <button
          className="fab"
          onClick={() => { if (searchOpen) { setQuery(''); setSearchOpen(false); } else setSearchOpen(true); }}
          aria-label={searchOpen ? 'Fechar busca' : 'Buscar'}
        >
          {searchOpen ? <IconClose /> : <IconSearch />}
        </button>}
        </>}

        {sheetOpen && (
          <SortSheet sort={sort} setSort={setSort} decades={decades} decade={decade} setDecade={setDecade} onClose={() => setSheetOpen(false)} />
        )}
        {peopleOpen && (
          <PeopleSheet
            users={users || []}
            profiles={profiles}
            collections={collections}
            who={who}
            setWho={setWho}
            nameOf={nameOf}
            onRefresh={() => { load(true); setPeopleOpen(false); }}
            onClose={() => setPeopleOpen(false)}
          />
        )}
        {nav.stack.map((entry, i) => {
          const z = 50 + i * 2;
          if (entry.type === 'artist') {
            const group = groups.get(entry.id);
            return group ? (
              <ArtistPage key={i} z={z} group={group} whereLabel={whereLabel} onBack={() => nav.closeAt(i)} onOpenRelease={(it) => setOpen(it, group.items)} selecting={selActive || null} favs={favs} onToggleSelect={toggleDraft} onLongPress={startSelecting} />
            ) : (
              <div key={i} className="artist-page" style={{ zIndex: z }}>
                <div className="state"><p>Este artista não está nos acervos ativos.</p><button className="pill" onClick={() => nav.closeAt(i)}>Voltar</button></div>
              </div>
            );
          }
          if (entry.type === 'detail') {
            const item = entry.item;
            const from = entry.list || [];
            const pos = from.findIndex((x) => x.id === item.id);
            const step = (d) => {
              const next = from[pos + d];
              if (pos >= 0 && next) nav.updateAt(i, { ...entry, item: next, dir: d > 0 ? 'next' : 'prev' });
            };
            return (
              <Detail
                dir={entry.dir}
                position={pos >= 0 && from.length > 1 ? { index: pos, total: from.length } : null}
                onNext={() => step(1)}
                onPrev={() => step(-1)}
                key={i}
                z={z}
                item={item}
                onClose={() => nav.closeAt(i)}
                onPickGenre={pickGenre}
                shelf={shelf?.byId.get(item.id) || null}
                onLocate={locate}
                owners={multi ? item.owners?.map(nameOf) : null}
                onOpenArtist={(id) => {
                  // se o artista já está logo abaixo na pilha, só volta para ele
                  const below = nav.stack[i - 1];
                  below?.type === 'artist' && below.id === id ? nav.closeAt(i) : nav.push({ type: 'artist', id });
                }}
                isFav={favs.has(item.id)}
                onToggleFav={toggleFav}
                myTags={tagsOf(item.id)}
                onEditGenres={() => nav.push({ type: 'genres', item })}
                onPlay={playTrack}
                playing={playing ? { uri: playing.uri, paused: playState.paused } : null}
              />
            );
          }
          if (entry.type === 'genres' && entry.batch) {
            // lote: gêneros que todos os selecionados têm já vêm marcados; os que só alguns têm aparecem "parciais"
            const lists = entry.batch.map((id) => tagsOf(id));
            const all = lists.length ? lists.reduce((acc, l) => acc.filter((g) => l.includes(g))) : [];
            const some = [...new Set(lists.flat())].filter((g) => !all.includes(g));
            return (
              <GenreSheet
                key={i}
                z={z}
                title={`${entry.batch.length} ${entry.batch.length === 1 ? 'disco selecionado' : 'discos selecionados'}`}
                initial={all}
                partial={some}
                counts={genreCounts}
                custom={myGenres.custom}
                onSave={(chosen) => {
                  // marcados: entram em todos; desmarcados que todos tinham: saem de todos; parciais intocados ficam como estão
                  const remove = all.filter((g) => !chosen.includes(g));
                  myGenres.setTagsBatch(entry.batch, chosen, remove);
                  finishSelecting();
                }}
                onClose={() => nav.closeAt(i)}
              />
            );
          }
          if (entry.type === 'cores') {
            return <CoresSheet key={i} z={z} initial={entry.nicho} corDe={corDe} setCor={setCor} onClose={() => nav.closeAt(i)} />;
          }
          if (entry.type === 'genres') {
            return (
              <GenreSheet
                key={i}
                z={z}
                title={entry.item.title}
                initial={tagsOf(entry.item.id)}
                counts={genreCounts}
                custom={myGenres.custom}
                onSave={(list) => { myGenres.setTags(entry.item.id, list); nav.closeAt(i); }}
                onClose={() => nav.closeAt(i)}
              />
            );
          }
          if (entry.type === 'select' && selActive) {
            return (
              <div key={i} className="select-layer" style={{ zIndex: z }}>
                <div className="select-bar" role="toolbar" aria-label="Edição em lote">
                  <button className="select-btn select-btn--round" onClick={finishSelecting} aria-label="Cancelar" title="Cancelar"><IconClose /></button>
                  <span className="select-title">{selCount} {selCount === 1 ? 'selecionado' : 'selecionados'}</span>
                  <div className="select-actions">
                    <button className="select-btn select-btn--round select-btn--fav" onClick={applyFavorites} disabled={!selCount} aria-label={selAllFav ? 'Remover dos favoritos' : 'Favoritar'} title={selAllFav ? 'Remover dos favoritos' : 'Favoritar'}>
                      <IconStar filled={selAllFav} size={18} />
                    </button>
                    <button className="select-btn select-btn--save" onClick={openBatchGenres} disabled={!selCount}>Gêneros</button>
                  </div>
                </div>
                <p className="select-hint">Toque nos discos para escolher</p>
              </div>
            );
          }
          return null;
        })}
        {playing && (
          <SpotifyPlayer
            track={playing}
            toggle={toggleN}
            onState={setPlayState}
            onClose={() => { setPlaying(null); setPlayState({ paused: true }); }}
          />
        )}
      </main>
    </div>
    </NichoCoresProvider>
  );
}
