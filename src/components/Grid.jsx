import Cover from './Cover.jsx';
import { CoverDots } from '../nichoCores.jsx';
import { IconStar, IconCheck } from '../icons.jsx';
import { useLongPress } from '../useLongPress.js';

function GridItem({ item, isFav, selecting, selected, onOpen, onToggle, onLongPress }) {
  const lp = useLongPress(() => onLongPress?.(item));
  return (
    <button
      className={`grid-item ${selecting ? 'is-selecting' : ''} ${selected ? 'is-selected' : ''}`}
      {...(selecting ? {} : lp.handlers)}
      onClick={() => {
        if (lp.consumed()) return;
        selecting ? onToggle(item) : onOpen(item);
      }}
      aria-pressed={selecting ? selected : undefined}
    >
      <span className="grid-cover">
        <Cover src={item.cover || item.thumb} alt={item.title} />
        <CoverDots item={item} />
        {selecting ? (
          <span className="sel-mark">{selected ? <IconCheck /> : null}</span>
        ) : (
          isFav && <span className="fav-badge"><IconStar filled size={13} /></span>
        )}
      </span>
      <span className="grid-title">{item.title}</span>
      <span className="grid-artist">{item.artist}</span>
    </button>
  );
}

export default function Grid({ items, onOpen, favs, selecting, onToggleSelect, onLongPress, className = '' }) {
  return (
    <div className={`grid ${className}`}>
      {items.map((item) => (
        <GridItem
          key={item.instanceId || item.id}
          item={item}
          isFav={favs?.has(item.id)}
          selecting={!!selecting}
          selected={selecting?.has(item.id)}
          onOpen={onOpen}
          onToggle={onToggleSelect}
          onLongPress={onLongPress}
        />
      ))}
    </div>
  );
}
