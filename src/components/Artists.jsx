import { useMemo, useState } from 'react';
import Cover from './Cover.jsx';
import { CoverDots } from '../nichoCores.jsx';
import ArtistPhoto from './ArtistPhoto.jsx';
import { IconSearch, IconClose } from '../icons.jsx';

const VARIOUS = 194; // "Various" no Discogs
const collator = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });
const norm = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const stripArticle = (s) => s.replace(/^(the|a|an|os|as|o|el|la|los|las|le|les)\s+/i, '');

// Agrupa os discos por artista (um disco com dois artistas entra nos dois).
export function groupByArtist(items) {
  const map = new Map();
  (items || []).forEach((it) =>
    (it.artists || []).forEach((a) => {
      if (!a.id || a.id === VARIOUS) return;
      if (!map.has(a.id)) map.set(a.id, { id: a.id, name: a.name, items: [] });
      const g = map.get(a.id);
      if (!g.items.includes(it)) g.items.push(it);
    })
  );
  map.forEach((g) => g.items.sort((a, b) => (a.year || 9999) - (b.year || 9999)));
  return map;
}

export const discos = (n) => `${n} ${n === 1 ? 'disco' : 'discos'}`;

export default function Artists({ groups, onOpenArtist, onOpenRelease }) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('mais');

  const list = useMemo(() => {
    const q = norm(query.trim());
    const arr = [...groups.values()].filter((g) => !q || norm(g.name).includes(q));
    return arr.sort((a, b) =>
      sort === 'az'
        ? collator.compare(stripArticle(a.name), stripArticle(b.name))
        : b.items.length - a.items.length || collator.compare(stripArticle(a.name), stripArticle(b.name))
    );
  }, [groups, query, sort]);

  return (
    <div className="artists">
      <div className="artists-tools">
        <label className="search search--inline">
          <IconSearch />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar artista" />
          {query && <button className="search-clear" onClick={() => setQuery('')} aria-label="Limpar"><IconClose /></button>}
        </label>
        <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar artistas">
          <option value="mais">Mais discos</option>
          <option value="az">A–Z</option>
        </select>
      </div>
      {query.trim() ? <p className="artists-count">{list.length} de {groups.size} artistas</p> : <div className="artists-gap" />}

      {list.length === 0 && <p className="muted artists-empty">Nenhum artista encontrado.</p>}

      {list.map((g) => (
        <article
          key={g.id}
          className="artist-card"
          onClick={() => onOpenArtist(g.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onOpenArtist(g.id)}
        >
          <div className="artist-card-head">
            <ArtistPhoto id={g.id} name={g.name} />
            <div>
              <h2 className="display">{g.name}</h2>
              <span className="count-pill">{discos(g.items.length)}</span>
            </div>
          </div>
          <div className="artist-row" onClick={(e) => e.stopPropagation()}>
            {g.items.map((it) => (
              <button key={it.id} className="artist-row-item" onClick={() => onOpenRelease(it, g.items)} title={`${it.title}${it.year ? ` (${it.year})` : ''}`}>
                <Cover src={it.cover || it.thumb} alt={it.title} />
                <CoverDots item={it} />
              </button>
            ))}
          </div>
          <p className="artist-card-foot">Toque para ver os discos</p>
        </article>
      ))}
    </div>
  );
}
