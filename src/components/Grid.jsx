import Cover from './Cover.jsx';

export default function Grid({ items, onOpen }) {
  return (
    <div className="grid">
      {items.map((item) => (
        <button key={item.instanceId || item.id} className="grid-item" onClick={() => onOpen(item)}>
          <Cover src={item.cover || item.thumb} alt={item.title} />
          <span className="grid-title">{item.title}</span>
          <span className="grid-artist">{item.artist}</span>
        </button>
      ))}
    </div>
  );
}
