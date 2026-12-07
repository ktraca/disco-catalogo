// Indicador de posição com janela (coleções grandes não viram um mar de pontos).
export default function Dots({ count, index, setIndex }) {
  const max = 17;
  let start = 0;
  if (count > max) start = Math.max(0, Math.min(count - max, index - Math.floor(max / 2)));
  const end = Math.min(count, start + max);
  const dots = [];
  for (let i = start; i < end; i++) {
    const edge = count > max && ((i === start && start > 0) || (i === end - 1 && end < count));
    dots.push(
      <button
        key={i}
        className={`dot ${i === index ? 'is-active' : ''} ${edge ? 'is-edge' : ''}`}
        onClick={() => setIndex(i)}
        aria-label={`Disco ${i + 1} de ${count}`}
      />
    );
  }
  return <div className="dots">{dots}</div>;
}
