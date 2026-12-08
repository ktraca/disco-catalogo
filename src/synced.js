import { useCallback, useEffect, useRef, useState } from 'react';

// Valor pessoal (favoritos, gêneros) guardado sempre no aparelho e, se o banco
// gratuito da Vercel estiver ativado, também sincronizado entre aparelhos.
//   key      'favoritos' | 'generos' (nome no servidor)
//   local    chave no localStorage
//   empty    valor vazio
//   merge    (remoto, local) => valor; usado só na primeira sincronização
export function useSynced({ key, local, empty, merge }) {
  const read = () => {
    try { return JSON.parse(localStorage.getItem(local) || 'null') ?? empty; } catch { return empty; }
  };
  const [value, setValue] = useState(read);
  const [sync, setSync] = useState('local'); // local | ok | erro
  const remote = useRef(false);
  const writeLocal = (v) => { try { localStorage.setItem(local, JSON.stringify(v)); } catch { /* cheio */ } };

  const push = (v) =>
    fetch(`/api/favorites?key=${key}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Disco-App': '1' },
      body: JSON.stringify({ value: v }),
    }).then((r) => { if (!r.ok) throw new Error(`Erro ${r.status}`); });

  useEffect(() => {
    fetch(`/api/favorites?key=${key}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(async (data) => {
        if (!data?.enabled) return;
        remote.current = true;
        let v = data.value ?? data.ids ?? empty;
        const flag = `${local}:synced`;
        if (!localStorage.getItem(flag)) {
          const merged = merge(v, read());
          if (JSON.stringify(merged) !== JSON.stringify(v)) await push(merged);
          v = merged;
          localStorage.setItem(flag, '1');
        }
        writeLocal(v);
        setValue(v);
        setSync('ok');
      })
      .catch(() => remote.current && setSync('erro'));
  }, []);

  const update = useCallback((fn) => {
    setValue((cur) => {
      const next = typeof fn === 'function' ? fn(cur) : fn;
      writeLocal(next);
      if (remote.current) push(next).then(() => setSync('ok')).catch(() => setSync('erro'));
      return next;
    });
  }, []);

  return [value, update, sync];
}
