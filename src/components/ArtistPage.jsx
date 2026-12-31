import { useState } from 'react';
import Cover from './Cover.jsx';
import { CoverDots } from '../nichoCores.jsx';
import ArtistPhoto from './ArtistPhoto.jsx';
import { cachedArtist, cleanBio } from '../api.js';
import { discos } from './Artists.jsx';
import { IconBack, IconCheck, IconStar } from '../icons.jsx';
import { useLongPress } from '../useLongPress.js';

function AlbumCard({ it, selecting, selected, isFav, onOpen, onToggle, onLongPress }) {
  const lp = useLongPress(() => onLongPress?.(it));
  return (
    <button
      className={`album-card ${selecting ? 'is-selecting' : ''} ${selected ? 'is-selected' : ''}`}
      {...(selecting ? {} : lp.handlers)}
      onClick={() => {
        if (lp.consumed()) return;
        selecting ? onToggle(it) : onOpen(it);
      }}
    >
      <span className="album-cover">
        <Cover src={it.cover || it.thumb} alt={it.title} />
        <CoverDots item={it} />
        {selecting ? (
          <span className="sel-mark">{selected ? <IconCheck /> : null}</span>
        ) : (
          isFav && <span className="fav-badge"><IconStar filled size={13} /></span>
        )}
      </span>
      <span className="album-card-body">
        <strong>{it.title}</strong>
        <span>{it.artist}</span>
        {it.label && <small>{it.label}</small>}
        {it.year ? <small>{it.year}</small> : null}
      </span>
    </button>
  );
}

export default function ArtistPage({ group, whereLabel, onBack, onOpenRelease, z, selecting, favs, onToggleSelect, onLongPress }) {
  const [data, setData] = useState(() => cachedArtist(group.id));
  const [expanded, setExpanded] = useState(false);
  const bio = data ? data.bio ?? cleanBio(data.profile) : '';
  const long = bio.length > 320;

  return (
    <div className="artist-page" style={{ zIndex: z }}>
      <div className="artist-page-bar">
        <button className="icon-btn" onClick={onBack} aria-label="Voltar"><IconBack /></button>
        <span className="display">Artista</span>
      </div>
      <div className="artist-page-scroll">
        <div className="artist-hero">
          <ArtistPhoto id={group.id} name={group.name} size={104} priority onData={setData} />
          <div>
            <h1 className="display">{data?.name?.replace(/\s\(\d+\)$/, '') || group.name}</h1>
            <p className="artist-hero-count">{discos(group.items.length)} {whereLabel}</p>
          </div>
        </div>

        {!data && <div className="artist-bio"><span className="skeleton" /><span className="skeleton" /></div>}
        {data && bio && (
          <div className="artist-bio">
            <p className={expanded || !long ? '' : 'is-clamped'}>{bio}</p>
            {long && <button className="link-btn" onClick={() => setExpanded(!expanded)}>{expanded ? 'Ler menos' : 'Ler mais'}</button>}
            {data.bioSource === 'wikipedia' && (
              <p className="bio-source">Fonte: {data.bioUrl ? <a href={data.bioUrl} target="_blank" rel="noreferrer">Wikipédia</a> : 'Wikipédia'}</p>
            )}
            {data.bioSource === 'traducao' && <p className="bio-source">Traduzido automaticamente do Discogs</p>}
            {data.bioSource === 'discogs' && <p className="bio-source">Tradução indisponível agora; texto original do Discogs</p>}
          </div>
        )}
        {data && !bio && <p className="artist-bio muted">O Discogs não tem biografia deste artista.</p>}
        {data?.uri && <a className="discogs-link artist-link" href={data.uri} target="_blank" rel="noreferrer">Ver no Discogs ↗</a>}

        <div className="album-grid">
          {group.items.map((it) => (
            <AlbumCard
              key={it.id}
              it={it}
              selecting={!!selecting}
              selected={selecting?.has(it.id)}
              isFav={favs?.has(it.id)}
              onOpen={onOpenRelease}
              onToggle={onToggleSelect}
              onLongPress={onLongPress}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
