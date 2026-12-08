import { IconCheck } from '../icons.jsx';

export const SORTS = [
  { id: 'added', label: 'Adicionados recentemente' },
  { id: 'artist', label: 'Artista (A–Z)' },
  { id: 'title', label: 'Título (A–Z)' },
  { id: 'year-desc', label: 'Ano (mais novo primeiro)' },
  { id: 'year-asc', label: 'Ano (mais antigo primeiro)' },
];

export default function SortSheet({ sort, setSort, decades, decade, setDecade, onClose }) {
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label="Ordenar e filtrar" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        <h3 className="display">Ordenar por</h3>
        <ul className="sheet-list">
          {SORTS.map((s) => (
            <li key={s.id}>
              <button className={sort === s.id ? 'is-on' : ''} onClick={() => { setSort(s.id); onClose(); }}>
                {s.label}
                {sort === s.id && <IconCheck />}
              </button>
            </li>
          ))}
        </ul>
        {decades.length > 1 && (
          <>
            <h3 className="display">Década</h3>
            <div className="chips chips--wrap">
              <button className={`chip ${decade == null ? 'is-on' : ''}`} onClick={() => setDecade(null)}>todas</button>
              {decades.map(([d, n]) => (
                <button key={d} className={`chip ${decade === d ? 'is-on' : ''}`} onClick={() => setDecade(d)}>
                  {d === 0 ? 'sem ano' : `anos ${String(d).slice(2)}`} <span className="chip-n">{n}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
