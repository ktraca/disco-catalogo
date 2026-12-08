import { useCallback, useEffect, useRef, useState } from 'react';

// Navegação em pilha, como num app: cada tela aberta por cima (disco, artista,
// ordenação, marcação de favoritos) entra na pilha, e "voltar" — o botão do app
// ou o do celular — fecha só a tela de cima, voltando para a anterior.
// O navegador recebe uma única entrada de histórico de "guarda" enquanto houver
// telas abertas, para que o voltar do celular não saia do app nem pule telas.
export function useNavStack() {
  const [stack, setStack] = useState([]);
  const stackRef = useRef(stack);
  stackRef.current = stack;
  const guard = useRef(false);
  const ignore = useRef(0);
  const settled = useRef([]); // funções para rodar quando o histórico assentar
  const flush = () => { const fns = settled.current; settled.current = []; fns.forEach((f) => f()); };

  const pushGuard = () => {
    window.history.pushState({ discoGuard: true }, '');
    guard.current = true;
  };

  useEffect(() => {
    if (stack.length > 0 && !guard.current) pushGuard();
    if (stack.length === 0 && guard.current) {
      // tudo fechado pelo app: remove a guarda sem disparar outro "voltar"
      ignore.current += 1;
      guard.current = false;
      window.history.back();
    }
  }, [stack.length]);

  useEffect(() => {
    const onPop = () => {
      if (ignore.current > 0) {
        ignore.current -= 1;
        if (stackRef.current.length > 0 && !guard.current) pushGuard();
        if (ignore.current === 0) flush();
        return;
      }
      guard.current = false;
      const cur = stackRef.current;
      if (cur.length === 0) return;
      const next = cur.slice(0, -1);
      setStack(next);
      if (next.length > 0) pushGuard();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const push = useCallback((entry) => setStack((s) => [...s, entry]), []);
  // fecha a tela da posição i e tudo acima dela (pode ser chamado mais de uma vez)
  const closeAt = useCallback((i) => setStack((s) => (s.length > i ? s.slice(0, i) : s)), []);
  const pop = useCallback(() => setStack((s) => s.slice(0, -1)), []);
  // troca a tela de cima por outra (ex.: do disco para o artista dele)
  const replaceTop = useCallback((entry) => setStack((s) => [...s.slice(0, -1), entry]), []);
  // fecha tudo; `then` roda depois que o histórico do navegador assentar
  // troca a tela da posição i (ex.: próximo disco dentro da tela do disco)
  const updateAt = useCallback((i, entry) => setStack((s) => (s.length > i ? [...s.slice(0, i), entry, ...s.slice(i + 1)] : s)), []);
  const reset = useCallback((then) => {
    if (then) {
      if (stackRef.current.length === 0 && !guard.current && ignore.current === 0) then();
      else settled.current.push(then);
    }
    setStack([]);
  }, []);
  const closeType = useCallback((type) => setStack((s) => {
    const i = s.findIndex((e) => e.type === type);
    return i >= 0 ? s.slice(0, i) : s;
  }), []);

  return { stack, push, pop, closeAt, closeType, replaceTop, reset, updateAt };
}
