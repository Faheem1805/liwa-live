import { useEffect, useState } from 'react';
import { getSaved, toggleSaved, whatsappLink, instagramLink, bump, subscribe } from '../store.js';
import { CatBadge, DemoBadge } from '../components.jsx';
import { Icon } from '../icons.jsx';

export default function Saved({ sellers, loaded, notify }) {
  const [ids, setIds] = useState(getSaved);
  useEffect(() => subscribe(() => setIds(getSaved())), []);
  const byId = Object.fromEntries(sellers.map((s) => [s.id, s]));
  const list = ids.map((id) => byId[id] || { id, missing: true });

  return (
    <div className="page">
      <h1 className="h-sm">Saved booths</h1>
      <div className="after-card">
        <strong>After the festival</strong>
        <p>
          The festival ends on 2 January 2027, but your saved booths stay here. Reorder dates, oud or crafts and
          message the makers directly on WhatsApp or Instagram.
        </p>
      </div>

      {loaded && list.length === 0 && (
        <div className="empty">
          <Icon name="heart" size={32} className="empty-ico" />
          <p>No saved booths yet. Tap “Save booth” on any booth page.</p>
          <a className="btn primary" href="#/">
            Discover booths
          </a>
        </div>
      )}

      <div className="saved-grid">
      {list.map((s) =>
        s.missing ? (
          <div key={s.id} className="saved-card">
            <div className="muted">This booth is no longer on this device.</div>
            <button className="btn ghost small-btn" onClick={() => toggleSaved(s.id)}>
              Remove
            </button>
          </div>
        ) : (
          <div key={s.id} className="saved-card">
            <a className="saved-top" href={`#/booth/${encodeURIComponent(s.id)}`}>
              {s.photos?.[0] ? <img src={s.photos[0]} alt="" /> : <div className="bc-ph sq">—</div>}
              <div>
                <strong>{s.name}</strong>
                {s.nameAr && (
                  <div className="bc-ar" dir="rtl" lang="ar">
                    {s.nameAr}
                  </div>
                )}
                <div className="row wrap gap-s">
                  <CatBadge id={s.category} />
                  {s.demo && <DemoBadge />}
                </div>
              </div>
            </a>
            <div className="row gap wrap">
              <a
                className="btn grow"
                href={whatsappLink(s, `Hi, I found you on Liwa Live… We met at Liwa International Festival (${s.name}). I'd like to reorder: `)}
                target="_blank"
                rel="noopener"
                onClick={() => bump(s.id, 'whatsapp')}
              >
                <Icon name="chat" className="wa-ico" /> Reorder on WhatsApp
              </a>
              {instagramLink(s.instagram) && (
                <a className="btn" href={instagramLink(s.instagram)} target="_blank" rel="noopener" onClick={() => bump(s.id, 'instagram')}>
                  <Icon name="camera" /> Instagram
                </a>
              )}
              <button
                className="btn ghost"
                onClick={() => {
                  toggleSaved(s.id);
                  notify('Removed from Saved');
                }}
              >
                Remove
              </button>
            </div>
          </div>
        )
      )}
      </div>
      <p className="hint">Saved on this device. Cross-device sync comes with the shared backend.</p>
    </div>
  );
}
