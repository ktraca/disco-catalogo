import { createContext, useCallback, useContext, useMemo } from 'react';
import { useSynced } from './synced.js';

// Cor do adesivo (bolinha) de cada nicho: a mesma que vai colada na estante e na capa.
// Cores comuns em adesivos redondos; qualquer outra pode ser escolhida em "outra cor".
export const PALETA = [
  { nome: 'vermelho', cor: '#e0312f' },
  { nome: 'laranja', cor: '#f58220' },
  { nome: 'amarelo', cor: '#fcd116' },
  { nome: 'verde-claro', cor: '#8cc63f' },
  { nome: 'verde', cor: '#1f9d4d' },
  { nome: 'azul-claro', cor: '#4fb8e8' },
  { nome: 'azul', cor: '#1f5fbf' },
  { nome: 'roxo', cor: '#7b3fa0' },
  { nome: 'rosa', cor: '#f06ba8' },
  { nome: 'marrom', cor: '#7a4a2a' },
  { nome: 'preto', cor: '#1a1a1a' },
  { nome: 'branco', cor: '#ffffff' },
  { nome: 'dourado', cor: '#c9a13b' },
  { nome: 'prata', cor: '#b4b8bf' },
];
// cores de partida, até você escolher as dos seus adesivos
const INICIAIS = { 1: '#e0312f', 2: '#1f5fbf', 3: '#fcd116', 4: '#1f9d4d' };

export const nomeDaCor = (cor) => PALETA.find((p) => p.cor === cor)?.nome || 'cor personalizada';

export function useNichoCores() {
  const [cores, update] = useSynced({
    key: 'nichos',
    local: 'disco:nichos:v1',
    empty: {},
    merge: (remote, local) => ({ ...(local || {}), ...(remote || {}) }),
  });
  const corDe = useCallback((n) => cores[n] || INICIAIS[n] || '#b4b8bf', [cores]);
  const setCor = useCallback((n, cor) => update((cur) => ({ ...cur, [n]: cor.toLowerCase() })), [update]);
  return { corDe, setCor };
}

const Ctx = createContext({ corDe: () => '#b4b8bf', byId: null });

export function NichoCoresProvider({ corDe, byId, children }) {
  const value = useMemo(() => ({ corDe, byId }), [corDe, byId]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// bolinha ao lado do nome do nicho
export function NichoDot({ n }) {
  const { corDe } = useContext(Ctx);
  return <span className="nicho-dot" style={{ background: corDe(n) }} aria-hidden="true" />;
}

// bolinha no canto da capa; disco com cópias em nichos diferentes mostra uma de cada
export function CoverDots({ item }) {
  const { corDe, byId } = useContext(Ctx);
  const nichos = item.shelf ? [item.shelf.nicho] : [...new Set((byId?.get(item.id) || []).map((r) => r.nicho))];
  if (!nichos.length) return null;
  return (
    <span className="cover-dots">
      {nichos.map((n) => <span key={n} className="cover-dot" style={{ background: corDe(n) }} role="img" aria-label={`Nicho ${n}`} />)}
    </span>
  );
}
