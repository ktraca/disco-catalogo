import { useEffect, useMemo, useRef, useState } from 'react';
import { loadSpotify, matchTracks } from '../spotify.js';
import { useSwipe } from '../useSwipe.js';
import Cover from './Cover.jsx';
import { CoverDots, NichoDot } from '../nichoCores.jsx';
import { loadRelease } from '../api.js';
import { IconBack, IconStar, IconEdit, IconPlay, IconPause } from '../icons.jsx';

function totalDuration(tracks) {
  let secs = 0;
  let ok = false;
  const add = (d) => {
    const m = /^(\d+):(\d{2})$/.exec(d || '');
    if (m) { secs += +m[1] * 60 + +m[2]; ok = true; }
  };
  tracks.forEach((t) => (t.sub.length ? t.sub.forEach((s) => add(s.duration)) : add(t.duration)));
  if (!ok) return null;
  const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
  return h ? `${h}h ${m}min` : `${m}:${String(s).padStart(2, '0')}`;
}

export default function Detail({ z, item, onClose, onPickGenre, shelf, onLocate, owners, onOpenArtist, isFav, onToggleFav, myTags = [], onEditGenres, dir, position, onNext, onPrev, onPlay, playing }) {
  const [sp, setSp] = useState(null);
  const [rel, setRel] = useState(null);
  const scrollRef = useRef(null);
  // arrastar para os lados: disco anterior/próximo na ordem da lista de origem
  useSwipe(scrollRef, { onLeft: onNext, onRight: onPrev, enabled: !!position });
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    setRel(null);
    setError(null);
    loadRelease(item.id).then((r) => alive && setRel(r)).catch((e) => alive && setError(e.message));
    setSp(null);
    if (onPlay) loadSpotify(item).then((d) => alive && setSp(d)).catch(() => alive && setSp({ enabled: true, error: true }));
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    const onKey = (e) => {
      // só a tela de disco do topo responde ao teclado
      const all = document.querySelectorAll('.detail');
      if (all[all.length - 1] !== scrollRef.current?.parentElement) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext?.();
      if (e.key === 'ArrowLeft') onPrev?.();
    };
    window.addEventListener('keydown', onKey);
    return () => { alive = false; window.removeEventListener('keydown', onKey); };
  }, [item.id]);

  const tracks = rel?.tracklist || [];
  const matches = useMemo(() => matchTracks(tracks, sp?.found ? sp.tracks : []), [tracks, sp]);
  const hasPlay = matches.size > 0;
  const play = (spt, label) => onPlay?.({ uri: spt.uri, title: label, artist: item.artist, cover: item.cover, n: Date.now() });
  const songCount = tracks.filter((t) => t.type !== 'heading').length;
  const total = rel ? totalDuration(tracks.filter((t) => t.type !== 'heading')) : null;

  return (
    <div className="detail" style={{ zIndex: z }} role="dialog" aria-modal="true" aria-label={item.title}>
      <div className="detail-bg" style={{ backgroundImage: item.cover ? `url(${item.cover})` : 'none' }} />
      <div className="detail-scroll" ref={scrollRef}>
        <div className="detail-bar">
          <button className="bar-btn" onClick={onClose} aria-label="Voltar"><IconBack /></button>
          {onToggleFav && (
            <button
              className={`bar-btn fav-toggle ${isFav ? 'is-on' : ''}`}
              onClick={() => onToggleFav(item.id)}
              aria-pressed={isFav}
              aria-label={isFav ? 'Remover dos favoritos' : 'Marcar como favorito'}
              title={isFav ? 'Remover dos favoritos' : 'Marcar como favorito'}
            >
              <IconStar filled={isFav} size={20} />
            </button>
          )}
          {position && <span className="detail-pos">{position.index + 1} de {position.total}</span>}
        </div>
        <div key={item.id} className={`detail-body ${dir ? `slide-${dir}` : ''}`}>
        <div className="detail-cover">
          <Cover src={rel?.image || item.cover} alt={item.title} eager />
          <CoverDots item={item} />
        </div>
        <h2 className="display detail-title">{item.title}</h2>
        {onOpenArtist && item.artists?.some((x) => x.id && x.id !== 194) ? (
          <button className="artist-name detail-artist" onClick={() => onOpenArtist(item.artists.find((x) => x.id && x.id !== 194).id)}>{item.artist}</button>
        ) : (
          <p className="artist-name detail-artist">{item.artist}</p>
        )}
        <p className="detail-meta">
          {[item.year || rel?.released, item.label].filter(Boolean).join(' · ')}
          {rel?.country ? ` · ${rel.country}` : ''}
        </p>
        {shelf?.length > 0 && (
          <button className="detail-shelf" onClick={() => onLocate?.(shelf[0])} title="Ver na estante">
            <NichoDot n={shelf[0].nicho} />
            <span>
              <strong>Nicho {shelf[0].nicho}</strong> · {shelf[0].secao} · {shelf.map((r) => `${r.ordem}º`).join(' e ')} {shelf.length > 1 ? 'discos' : 'disco'}
            </span>
          </button>
        )}
        {owners?.length > 0 && (
          <p className="detail-owners">Na coleção de {owners.join(' e ')}</p>
        )}
        <div className="detail-tags">
          {myTags.map((g) => (
            <button key={g} className="tag" onClick={() => onPickGenre(g)}>{g}</button>
          ))}
          {onEditGenres && (
            <button className={`tag tag--edit ${myTags.length ? '' : 'is-empty'}`} onClick={onEditGenres} aria-label="Editar gêneros">
              <IconEdit size={13} /> {myTags.length ? 'editar' : 'classificar gêneros'}
            </button>
          )}
        </div>

        <section className="tracks">
          <div className="tracks-head">
            <h3 className="display">Faixas</h3>
            {rel && <span>{songCount} {songCount === 1 ? 'faixa' : 'faixas'}{total ? ` · ${total}` : ''}</span>}
          </div>
          {sp?.found && (
            <button className="spotify-album" onClick={() => onPlay?.({ uri: sp.album.uri, title: item.title, artist: item.artist, cover: item.cover, n: Date.now() })}>
              <span className="spotify-dot" /> Tocar o disco no Spotify
            </button>
          )}
          {sp?.enabled && sp.found === false && <p className="spotify-miss">Não encontrei este disco no Spotify.</p>}
          {!rel && !error && (
            <ol className="tracklist is-loading">
              {Array.from({ length: 8 }).map((_, i) => <li key={i}><span className="skeleton" /></li>)}
            </ol>
          )}
          {error && <p className="muted">Não foi possível carregar as faixas ({error}).</p>}
          {rel && tracks.length === 0 && <p className="muted">O Discogs não tem a lista de faixas deste disco.</p>}
          {rel && tracks.length > 0 && (
            <ol className="tracklist">
              {tracks.map((t, i) =>
                t.type === 'heading' ? (
                  <li key={i} className="track-heading caps">{t.title}</li>
                ) : (
                  <li key={i} className={`track ${hasPlay ? 'track--play' : ''} ${matches.get(i) && playing?.uri === matches.get(i).uri ? 'is-playing' : ''}`}>
                    {hasPlay && (
                      matches.get(i) ? (
                        <button
                          className="track-play"
                          onClick={() => play(matches.get(i), t.title)}
                          aria-label={`Tocar ${t.title}`}
                        >
                          {playing?.uri === matches.get(i).uri && !playing.paused ? <IconPause size={12} /> : <IconPlay size={12} />}
                        </button>
                      ) : <span className="track-play track-play--off" title="Faixa não encontrada no Spotify" />
                    )}
                    <span className="track-pos">{t.position || '·'}</span>
                    <span className="track-title">
                      {t.title}
                      {t.artists && <small>{t.artists}</small>}
                      {t.sub.length > 0 && (
                        <span className="subtracks">
                          {t.sub.map((s, j) => (
                            <span key={j}>{s.position ? `${s.position}. ` : ''}{s.title}{s.duration ? ` (${s.duration})` : ''}</span>
                          ))}
                        </span>
                      )}
                    </span>
                    <span className="track-dur">{t.duration}</span>
                  </li>
                )
              )}
            </ol>
          )}
        </section>

        {rel?.labels?.length > 0 && (
          <p className="detail-foot">
            {rel.labels.map((l) => `${l.name}${l.catno && l.catno !== 'none' ? ` — ${l.catno}` : ''}`).join(' / ')}
          </p>
        )}
        {rel && (
          <a className="discogs-link" href={rel.uri} target="_blank" rel="noreferrer">Ver no Discogs ↗</a>
        )}
        </div>
      </div>
    </div>
  );
}
