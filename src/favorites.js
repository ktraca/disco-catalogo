import { useCallback, useState } from 'react';

// Favoritos guardados neste aparelho (pelo id do disco no Discogs,
// então o mesmo disco fica favorito em qualquer coleção ativa).
const KEY = 'disco:favs:v1';

function read() {
  try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return new Set(); }
}

export function useFavorites() {
  const [favs, setFavs] = useState(read);
  const save = useCallback((next) => {
    const set = new Set(next);
    setFavs(set);
    try { localStorage.setItem(KEY, JSON.stringify([...set])); } catch { /* cheio */ }
  }, []);
  const toggle = useCallback((id) => {
    setFavs((cur) => {
      const set = new Set(cur);
      set.has(id) ? set.delete(id) : set.add(id);
      try { localStorage.setItem(KEY, JSON.stringify([...set])); } catch { /* cheio */ }
      return set;
    });
  }, []);
  return { favs, toggle, save };
}
