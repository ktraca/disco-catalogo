import { useCallback, useMemo } from 'react';
import { useSynced } from './synced.js';

// Gêneros próprios: substituem os do Discogs nos filtros e na tela do disco.
// Sugestões iniciais para a nuvem (as mais usadas na sua coleção aparecem primeiro e maiores).
export const SUGGESTED = [
  'mpb', 'samba', 'bossa nova', 'rock', 'rock nacional', 'jazz', 'pop', 'soul', 'funk', 'blues',
  'choro', 'forró', 'baião', 'tropicália', 'clássica', 'eletrônica', 'reggae', 'hip hop', 'rap',
  'trilha sonora', 'instrumental', 'sertanejo', 'axé', 'frevo', 'pagode', 'folk', 'country',
  'disco', 'gospel', 'latina', 'world music', 'infantil', 'erudita', 'punk', 'metal', 'indie',
];

export const cleanName = (g) => String(g ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('pt-BR').slice(0, 40);

export function useMyGenres() {
  const [data, update, sync] = useSynced({
    key: 'generos',
    local: 'disco:generos:v1',
    empty: { tags: {}, custom: [] },
    // na primeira sincronização vale o que estiver no banco; o aparelho só completa o que faltar
    merge: (remote, local) => ({
      tags: { ...(local?.tags || {}), ...(remote?.tags || {}) },
      custom: [...new Set([...(remote?.custom || []), ...(local?.custom || [])])],
    }),
  });

  const tagsOf = useCallback((id) => data.tags?.[id] || [], [data]);

  const setTags = useCallback(
    (id, list) =>
      update((cur) => {
        const tags = { ...(cur.tags || {}) };
        const clean = [...new Set(list.map(cleanName).filter(Boolean))].slice(0, 20);
        if (clean.length) tags[id] = clean;
        else delete tags[id];
        // gêneros novos (fora das sugestões) ficam guardados para aparecer na nuvem
        const custom = [...new Set([...(cur.custom || []), ...clean.filter((g) => !SUGGESTED.includes(g))])];
        return { tags, custom };
      }),
    [update]
  );

  const setTagsBatch = useCallback(
    (ids, add, remove) =>
      update((cur) => {
        const tags = { ...(cur.tags || {}) };
        const addC = add.map(cleanName).filter(Boolean);
        ids.forEach((id) => {
          const next = [...new Set([...(tags[id] || []).filter((g) => !remove.includes(g)), ...addC])].slice(0, 20);
          if (next.length) tags[id] = next;
          else delete tags[id];
        });
        const custom = [...new Set([...(cur.custom || []), ...addC.filter((g) => !SUGGESTED.includes(g))])];
        return { tags, custom };
      }),
    [update]
  );

  // quantos discos usam cada gênero
  const counts = useMemo(() => {
    const c = new Map();
    Object.values(data.tags || {}).forEach((list) => list.forEach((g) => c.set(g, (c.get(g) || 0) + 1)));
    return c;
  }, [data]);

  return { tagsOf, setTags, setTagsBatch, counts, custom: data.custom || [], sync };
}
