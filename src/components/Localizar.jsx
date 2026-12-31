import { useEffect, useMemo } from 'react';
import Carousel from './Carousel.jsx';
import Dots from './Dots.jsx';
import Cover from './Cover.jsx';
import { CoverDots, NichoDot } from '../nichoCores.jsx';
import { NICHOS } from '../nichos.js';
import { IconSearch, IconClose, IconStar } from '../icons.jsx';

const norm = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Um disco da estante vira um "item" que o carrossel e a grade entendem.
// Linhas da planilha que não acharam disco no Discogs aparecem sem capa e não abrem.
export function shelfItem(row) {
  const key = `estante-${row.nicho}-${row.ordem}`;
  return row.item
    ? { ...row.item, instanceId: key, shelf: row }
    : { id: key, instanceId: key, title: row.title.trim(), artist: row.artist.replace(/\s\(\d+\)$/, ''), year: row.year, cover: null, missing: true, shelf: row };
}

export const shelfLabel = (row) => `Nicho ${row.nicho} · ${row.secao} · ${row.ordem}º`;

function ShelfCard({ item, isFav, onOpen, focused }) {
  const r = item.shelf;
  return (
    <button data-key={item.instanceId} className={`grid-item shelf-item ${item.missing ? 'is-missing' : ''} ${focused ? 'is-focused' : ''}`} onClick={() => !item.missing && onOpen(item)} title={item.missing ? 'Não encontrei este disco no Discogs' : undefined}>
      <span className="grid-cover">
        <Cover src={item.cover || item.thumb} alt={item.title} />
        <CoverDots item={item} />
        {r && <span className="shelf-pos">{r.ordem}</span>}
        {isFav && <span className="fav-badge"><IconStar filled size={13} /></span>}
      </span>
      <span className="grid-title">{item.title}</span>
      <span className="grid-artist">{item.artist}</span>
    </button>
  );
}

export default function Localizar({ shelf, view, nicho, setNicho, query, setQuery, index, setIndex, onOpen, favs, focus, onEditCores }) {
  const { rows, extras } = shelf;

  const q = norm(query.trim());
  const match = (it) => !q || norm(`${it.title} ${it.artist} ${it.year || ''}`).includes(q);

  // tudo como itens, na ordem da planilha
  const all = useMemo(() => rows.map(shelfItem), [rows]);
  const list = useMemo(() => {
    const base = nicho === 'fora' ? extras : all.filter((it) => nicho === 'todos' || it.shelf.nicho === nicho);
    return base.filter(match);
  }, [all, extras, nicho, q]);

  useEffect(() => { setIndex((i) => Math.min(i, Math.max(0, list.length - 1))); }, [list.length]);
  useEffect(() => {
    document.querySelector(`.loc-chips [data-nicho="${nicho}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [nicho]);

  // vindo da tela do disco: na grade, rola até ele e destaca
  useEffect(() => {
    if (!focus || view !== 'grid') return;
    const t = setTimeout(() => document.querySelector(`[data-key="${focus}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80);
    return () => clearTimeout(t);
  }, [focus, view]);

  const counts = useMemo(() => {
    const c = {};
    rows.forEach((r) => { c[r.nicho] = (c[r.nicho] || 0) + 1; });
    return c;
  }, [rows]);
  const missing = rows.filter((r) => !r.item).length;
  const current = list[Math.min(index, list.length - 1)];
  const open = (it) => !it.missing && onOpen(it, list.filter((x) => !x.missing));

  // grade: nicho → seção → discos
  const sections = useMemo(() => {
    if (nicho === 'fora') return [];
    const out = [];
    list.forEach((it) => {
      const r = it.shelf;
      let n = out[out.length - 1];
      if (!n || n.nicho !== r.nicho) { n = { nicho: r.nicho, secoes: [] }; out.push(n); }
      let s = n.secoes[n.secoes.length - 1];
      if (!s || s.secao !== r.secao) { s = { secao: r.secao, items: [] }; n.secoes.push(s); }
      s.items.push(it);
    });
    return out;
  }, [list, nicho]);
  const showExtras = view === 'grid' && (nicho === 'fora' || (nicho === 'todos' && extras.length > 0));
  const extrasShown = nicho === 'fora' ? list : extras.filter(match);

  return (
    <>
      <div className="loc-tools">
        <label className="search search--inline">
          <IconSearch />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Onde está… (disco ou artista)" />
          {query && <button className="search-clear" onClick={() => setQuery('')} aria-label="Limpar"><IconClose /></button>}
        </label>
      </div>
      <nav className="chips loc-chips" aria-label="Nichos">
        <button className="cores-btn" onClick={() => onEditCores(typeof nicho === 'number' ? nicho : null)}>
          <span className="cores-btn-dots">{NICHOS.map((n) => <NichoDot key={n.n} n={n.n} />)}</span> cores
        </button>
        <button data-nicho="todos" className={`chip ${nicho === 'todos' ? 'is-on' : ''}`} onClick={() => setNicho('todos')}>todos</button>
        {NICHOS.map((n) => (
          <button key={n.n} data-nicho={n.n} className={`chip ${nicho === n.n ? 'is-on' : ''}`} onClick={() => setNicho(n.n)} title={n.label}>
            <NichoDot n={n.n} /> nicho {n.n} <span className="chip-n">{counts[n.n] || 0}</span>
          </button>
        ))}
        {extras.length > 0 && (
          <button data-nicho="fora" className={`chip chip--muted ${nicho === 'fora' ? 'is-on' : ''}`} onClick={() => setNicho('fora')} title="Discos do Discogs que não estão na planilha">
            fora da planilha <span className="chip-n">{extras.length}</span>
          </button>
        )}
      </nav>
      {typeof nicho === 'number' && <p className="loc-desc">{NICHOS.find((n) => n.n === nicho)?.label}</p>}

      <section className={`content content--${view} content--loc`}>
        {list.length === 0 && (
          <div className="state">
            <p>Nenhum disco encontrado.</p>
            {(query || nicho !== 'todos') && <button className="pill" onClick={() => { setQuery(''); setNicho('todos'); }}>Ver todos</button>}
          </div>
        )}

        {view === 'carousel' && current && (
          <>
            <Carousel items={list} index={Math.min(index, list.length - 1)} setIndex={setIndex} onOpen={open} favs={favs} />
            <div className="loc-where">
              {current.shelf ? (
                <>
                  <button className="loc-where-n nicho-nome" onClick={() => onEditCores(current.shelf.nicho)} title="Mudar a cor do nicho"><NichoDot n={current.shelf.nicho} />Nicho {current.shelf.nicho}</button>
                  <span>{current.shelf.secao} · {current.shelf.ordem}º de {counts[current.shelf.nicho]}</span>
                </>
              ) : <span>Fora da planilha</span>}
            </div>
            <button className="now" onClick={() => open(current)}>
              <h2 className="display">{current.title}</h2>
            </button>
            <p className="artist-name now-artist">{current.artist}</p>
            <p className="now-meta">{current.missing ? 'não encontrei no Discogs' : current.year || ''}</p>
            <Dots count={list.length} index={Math.min(index, list.length - 1)} setIndex={setIndex} />
          </>
        )}

        {view === 'grid' && sections.map((n) => (
          <div key={n.nicho} className="loc-nicho">
            <header className="loc-nicho-head">
              <h2 className="display"><button className="nicho-nome" onClick={() => onEditCores(n.nicho)} title="Mudar a cor do nicho"><NichoDot n={n.nicho} />Nicho {n.nicho}</button></h2>
              <span className="count-pill">{n.secoes.reduce((a, s) => a + s.items.length, 0)} discos</span>
            </header>
            {n.secoes.map((s) => (
              <div key={s.secao} className="loc-secao">
                <h3 className="caps loc-secao-head">{s.secao}</h3>
                <div className="grid">
                  {s.items.map((it) => <ShelfCard key={it.instanceId} item={it} isFav={favs?.has(it.id)} onOpen={open} focused={it.instanceId === focus} />)}
                </div>
              </div>
            ))}
          </div>
        ))}

        {showExtras && extrasShown.length > 0 && (
          <div className="loc-nicho">
            <header className="loc-nicho-head">
              <h2 className="display">Fora da planilha</h2>
              <span className="count-pill">{extrasShown.length} discos</span>
            </header>
            <p className="loc-note">Discos do Discogs que não aparecem na planilha de nichos.</p>
            <div className="grid">
              {extrasShown.map((it) => <ShelfCard key={it.instanceId || it.id} item={it} isFav={favs?.has(it.id)} onOpen={(x) => onOpen(x, extrasShown)} />)}
            </div>
          </div>
        )}

        {view === 'grid' && missing > 0 && nicho === 'todos' && !q && (
          <p className="loc-note loc-note--end">{missing} {missing === 1 ? 'disco da planilha não foi encontrado' : 'discos da planilha não foram encontrados'} no Discogs e aparecem sem capa.</p>
        )}
      </section>
    </>
  );
}
