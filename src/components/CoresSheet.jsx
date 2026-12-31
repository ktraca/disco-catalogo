import { useEffect, useRef, useState } from 'react';
import { NICHOS } from '../nichos.js';
import { NichoDot, PALETA, nomeDaCor } from '../nichoCores.jsx';
import { IconCheck } from '../icons.jsx';

// Escolhe a cor do adesivo de cada nicho. Vale na hora, em todas as capas.
export default function CoresSheet({ z, initial, corDe, setCor, onClose }) {
  const [n, setN] = useState(initial || NICHOS[0].n);
  const cor = corDe(n);
  const custom = !PALETA.some((p) => p.cor === cor);
  const repetida = NICHOS.filter((x) => x.n !== n && corDe(x.n) === cor);

  // o seletor do aparelho só grava quando a cor é confirmada, não a cada movimento
  const input = useRef(null);
  const save = useRef(null);
  save.current = (c) => setCor(n, c);
  useEffect(() => {
    const el = input.current;
    const on = () => save.current(el.value);
    el.addEventListener('change', on);
    return () => el.removeEventListener('change', on);
  }, []);
  useEffect(() => { input.current.value = cor; }, [cor]);

  return (
    <div className="sheet-wrap" style={{ zIndex: z }} onClick={onClose}>
      <div className="sheet" role="dialog" aria-label="Cores dos nichos" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        <h3 className="display">Cores dos nichos</h3>
        <p className="genre-help">Escolha o nicho e toque na cor do adesivo que você vai colar nele e nos discos.</p>
        <ul className="cores-nichos">
          {NICHOS.map((x) => (
            <li key={x.n}>
              <button className={x.n === n ? 'is-on' : ''} onClick={() => setN(x.n)} aria-pressed={x.n === n}>
                <NichoDot n={x.n} />
                <span className="cores-text"><strong>Nicho {x.n}</strong><small>{x.label}</small></span>
                <span className="cores-nome">{nomeDaCor(corDe(x.n))}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="paleta" role="group" aria-label={`Cor do nicho ${n}`}>
          {PALETA.map((p) => (
            <button
              key={p.cor}
              className={`swatch ${p.cor === cor ? 'is-on' : ''} ${['branco', 'amarelo', 'prata'].includes(p.nome) ? 'is-light' : ''}`}
              style={{ background: p.cor }}
              onClick={() => setCor(n, p.cor)}
              aria-label={p.nome}
              aria-pressed={p.cor === cor}
              title={p.nome}
            >
              {p.cor === cor && <IconCheck />}
            </button>
          ))}
        </div>
        <label className={`outra-cor ${custom ? 'is-on' : ''}`}>
          <input ref={input} type="color" defaultValue={cor} aria-label="Outra cor" />
          Outra cor
        </label>
        {repetida.length > 0 && <p className="cores-aviso">Esta cor também está no nicho {repetida.map((x) => x.n).join(' e no ')}. Use cores diferentes para não confundir.</p>}
        <button className="pill pill--wide" onClick={onClose}>Pronto</button>
      </div>
    </div>
  );
}
