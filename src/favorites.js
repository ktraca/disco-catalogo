import { useCallback, useMemo } from 'react';
import { useSynced } from './synced.js';

// Favoritos pelo id do disco no Discogs (o mesmo disco vale em qualquer coleção ativa).
export function useFavorites() {
  const [ids, update, sync] = useSynced({
    key: 'favoritos',
    local: 'disco:favs:v1',
    empty: [],
    merge: (remote, local) => [...new Set([...(remote || []), ...(local || [])])],
  });
  const favs = useMemo(() => new Set(ids), [ids]);
  const save = useCallback((set) => update([...set]), [update]);
  const toggle = useCallback(
    (id) => update((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id])),
    [update]
  );
  return { favs, toggle, save, sync };
}
