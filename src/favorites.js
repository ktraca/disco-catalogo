import { useCallback, useEffect, useRef, useState } from 'react';

// Favoritos pelo id do disco no Discogs (o mesmo disco vale em qualquer coleção ativa).
// Sempre ficam no aparelho; se o banco da Vercel estiver ativado, também sincronizam
// entre todos os aparelhos.
const KEY = 'disco:favs:v1';
const SYNCED = 'disco:favs:synced';

function readLocal() {
  try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return new Set(); }
}
function writeLocal(set) {
  try { localStorage.setItem(KEY, JSON.stringify([...set])); } catch { /* cheio */ }
}

async function pushRemote(set) {
  const res = await fetch('/api/favorites', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'X-Disco-App': '1' },
    body: JSON.stringify({ ids: [...set] }),
  });
  if (!res.ok) throw new Error(`Erro ${res.status}`);
}

export function useFavorites() {
  const [favs, setFavs] = useState(readLocal);
  const [sync, setSync] = useState('local'); // local | ok | erro
  const remote = useRef(false);

  // ao abrir: busca a lista do banco; na primeira vez, junta com o que já havia no aparelho
  useEffect(() => {
    fetch('/api/favorites')
      .then((r) => (r.ok ? r.json() : null))
      .then(async (data) => {
        if (!data?.enabled) return;
        remote.current = true;
        let set = new Set(data.ids);
        if (!localStorage.getItem(SYNCED)) {
          const before = set.size;
          readLocal().forEach((id) => set.add(id));
          if (set.size !== before) await pushRemote(set);
          localStorage.setItem(SYNCED, '1');
        }
        writeLocal(set);
        setFavs(set);
        setSync('ok');
      })
      .catch(() => remote.current && setSync('erro'));
  }, []);

  const commit = useCallback((set) => {
    writeLocal(set);
    if (remote.current) pushRemote(set).then(() => setSync('ok')).catch(() => setSync('erro'));
  }, []);

  const save = useCallback((next) => {
    const set = new Set(next);
    setFavs(set);
    commit(set);
  }, [commit]);

  const toggle = useCallback((id) => {
    setFavs((cur) => {
      const set = new Set(cur);
      set.has(id) ? set.delete(id) : set.add(id);
      commit(set);
      return set;
    });
  }, [commit]);

  return { favs, toggle, save, sync };
}
