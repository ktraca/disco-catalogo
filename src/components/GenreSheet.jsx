import { useMemo, useState } from 'react';
import { SUGGESTED, cleanName } from '../myGenres.js';
import { IconPlus } from '../icons.jsx';

// Nuvem de gêneros para escolher vários; os mais usados aparecem primeiro e maiores.
export default function GenreSheet({ z, title, initial, partial = [], counts, custom, onSave, onClose }) {
  const [sel, setSel] = useState(() => new Set(initial));
  const [extra, setExtra] = useState([]);
  const [text, setText] = useState('');

  const options = useMemo(() => {
    const used = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR')).map(([g]) => g);
    return [...new Set([...initial, ...partial, ...extra, ...used, ...custom, ...SUGGESTED])];
  }, [counts, custom, initial, partial, extra]);
  const max = Math.max(1, ...counts.values());

  const toggle = (g) => setSel((cur) => { const n = new Set(cur); n.has(g) ? n.delete(g) : n.add(g); return n; });
  const add = () => {
    const g = cleanName(text);
    if (!g) return;
    if (!options.includes(g)) setExtra((e) => [g, ...e]);
    setSel((cur) => new Set(cur).add(g));
    setText('');
  };

  return (
    <div className="sheet-wrap" style={{ zIndex: z }} onClick={onClose}>
      <div className="sheet sheet--tall" role="dialog" aria-label="Gêneros do disco" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        <div className="genre-head">
          <h3 className="display">Gêneros</h3>
          <span>{title}</span>
        </div>
        <p className="genre-help">
          Toque para escolher um ou mais. Os mais usados na sua coleção aparecem maiores.
          {partial.length > 0 && ' Os tracejados estão só em parte dos discos: toque para aplicar em todos.'}
        </p>
        <div className="cloud">
          {options.map((g) => {
            const n = counts.get(g) || 0;
            const size = 13 + Math.round((n / max) * 7);
            return (
              <button key={g} className={`cloud-word ${sel.has(g) ? 'is-on' : partial.includes(g) ? 'is-partial' : ''}`} style={{ fontSize: size }} onClick={() => toggle(g)}>
                {g}{n > 0 && <small>{n}</small>}
              </button>
            );
          })}
        </div>
        <form className="genre-new" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Criar novo gênero" maxLength={40} />
          <button type="submit" className="icon-btn" aria-label="Adicionar gênero" disabled={!text.trim()}><IconPlus /></button>
        </form>
        <div className="genre-actions">
          <button className="select-btn" onClick={onClose}>Cancelar</button>
          <button className="select-btn select-btn--save" onClick={() => onSave([...sel])}>
            Salvar{sel.size ? ` (${sel.size})` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}
