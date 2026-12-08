import { IconCheck, IconDisc } from '../icons.jsx';

function Avatar({ profile }) {
  return (
    <span className="avatar avatar--sm">
      {profile?.avatar_url ? <img src={profile.avatar_url} alt="" referrerPolicy="no-referrer" /> : <IconDisc size={18} />}
    </span>
  );
}

// Escolha de coleção: cada pessoa ou todas juntas.
export default function PeopleSheet({ users, profiles, collections, who, setWho, nameOf, onRefresh, onClose }) {
  const count = (u) => (Array.isArray(collections[u]) ? collections[u].length : null);
  const total = new Set(users.flatMap((u) => (Array.isArray(collections[u]) ? collections[u].map((i) => i.id) : []))).size;
  const pick = (w) => { setWho(w); onClose(); };
  const sub = (u) => {
    if (collections[u]?.error) return 'não foi possível carregar';
    const n = count(u);
    return n == null ? 'carregando…' : `${n} ${n === 1 ? 'disco' : 'discos'} · ${u}`;
  };

  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label="Coleções" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        {users.length > 1 && (
          <>
            <h3 className="display">Coleções</h3>
            <ul className="people">
              <li>
                <button className={who === 'todos' ? 'is-on' : ''} onClick={() => pick('todos')}>
                  <span className="avatars is-stack">
                    {users.slice(0, 3).map((u) => <Avatar key={u} profile={profiles[u]} />)}
                  </span>
                  <span className="people-text">
                    <strong>Todas juntas</strong>
                    <small>{total} discos</small>
                  </span>
                  {who === 'todos' && <IconCheck />}
                </button>
              </li>
              {users.map((u) => (
                <li key={u}>
                  <button className={who === u ? 'is-on' : ''} onClick={() => pick(u)}>
                    <Avatar profile={profiles[u]} />
                    <span className="people-text">
                      <strong>{nameOf(u)}</strong>
                      <small>{sub(u)}</small>
                    </span>
                    {who === u && <IconCheck />}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        <button className="pill pill--wide" onClick={onRefresh}>Atualizar com o Discogs</button>
      </div>
    </div>
  );
}
