import { useMemo, useState } from 'react';
import { CATEGORIES, getSaved } from '../store.js';
import { CatBadge, DemoBadge } from '../components.jsx';
import { Icon, CatDot } from '../icons.jsx';
import { matchesSearch, splitEvents, useNow, fmtTime, relative } from '../util.js';

export function BoothCard({ s, saved }) {
  return (
    <a className="booth-card" href={`#/booth/${encodeURIComponent(s.id)}`}>
      <div className="bc-img">
        {s.photos?.[0] ? <img src={s.photos[0]} alt="" loading="lazy" /> : <div className="bc-ph">No photo yet</div>}
        {saved && (
          <span className="bc-saved" role="img" aria-label="Saved">
            <Icon name="heart" size={16} filled />
          </span>
        )}
      </div>
      <div className="bc-body">
        <div className="bc-title">{s.name}</div>
        {s.nameAr && (
          <div className="bc-ar" dir="rtl" lang="ar">
            {s.nameAr}
          </div>
        )}
        <div className="row wrap gap-s">
          <CatBadge id={s.category} />
          {s.demo && <DemoBadge />}
          {s.panorama && <span className="badge soft">360°</span>}
        </div>
        {s.products?.length > 0 && (
          <div className="bc-products">{s.products.slice(0, 3).map((p) => p.name).join(' · ')}</div>
        )}
      </div>
    </a>
  );
}

export default function Home({ sellers, events, loaded, dataTools }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const now = useNow();
  const saved = getSaved();

  const list = useMemo(
    () => sellers.filter((s) => (cat === 'all' || s.category === cat) && matchesSearch(s, q)),
    [sellers, q, cat]
  );
  const byId = useMemo(() => Object.fromEntries(sellers.map((s) => [s.id, s])), [sellers]);
  const { happening, upcoming } = splitEvents(events, now);
  const strip = [...happening, ...upcoming.slice(0, 3)].filter((e) => byId[e.boothId]);

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-kicker">Liwa International Festival · Tal Moreeb · 11 Dec 2026 – 2 Jan 2027</div>
        <h1>Find Liwa's makers. Keep them after the festival.</h1>
        <p className="hero-ar" dir="rtl" lang="ar">
          اكتشف حرفيي وبائعي مهرجان ليوا، وابقَ على تواصل معهم بعد انتهاء المهرجان
        </p>
        <div className="hero-cta row gap wrap">
          <a className="btn sand" href="#/map">
            <Icon name="map" /> Open festival map
          </a>
          <a className="btn outline-light" href="#/onboard">
            I'm a seller
          </a>
        </div>
      </section>

      <div className="search">
        <Icon name="search" className="muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search booths, products, categories…"
          aria-label="Search booths"
        />
      </div>

      <div className="chips" role="group" aria-label="Categories">
        <button className={'chip' + (cat === 'all' ? ' on' : '')} aria-pressed={cat === 'all'} onClick={() => setCat('all')}>
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            className={'chip' + (cat === c.id ? ' on' : '')}
            aria-pressed={cat === c.id}
            style={{ '--c': c.color }}
            onClick={() => setCat(c.id)}
          >
            <CatDot color={c.color} /> {c.label}
          </button>
        ))}
      </div>

      {strip.length > 0 && (
        <section>
          <div className="sec-head">
            <h2>Happening now &amp; up next</h2>
            <a href="#/events">All events</a>
          </div>
          <div className="hstrip">
            {strip.map((e) => {
              const isNow = e.start <= now;
              return (
                <a key={e.id} className={'ev-mini' + (isNow ? ' live' : '')} href={`#/booth/${encodeURIComponent(e.boothId)}`}>
                  <span className={'pill ' + (isNow ? 'live' : '')}>{isNow ? 'Live now' : `${fmtTime(e.start)} · ${relative(e.start, now)}`}</span>
                  <strong>{e.title}</strong>
                  <span className="muted">{byId[e.boothId]?.name}</span>
                </a>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <div className="sec-head">
          <h2>Booths {loaded && <span className="count">{list.length}</span>}</h2>
        </div>
        {loaded && sellers.length === 0 && (
          <div className="empty">
            <Icon name="empty" size={32} className="empty-ico" />
            <p>
              <strong>No booths on this device yet.</strong>
              <br />
              Register a real booth, or load clearly marked demo booths to try the app.
            </p>
            <div className="row gap wrap">
              <a className="btn primary" href="#/onboard">
                Register a booth
              </a>
              <button className="btn" onClick={dataTools.loadDemo}>
                Load demo data
              </button>
            </div>
          </div>
        )}
        {loaded && sellers.length > 0 && list.length === 0 && <p className="muted">No booths match your search.</p>}
        <div className="grid">
          {list.map((s) => (
            <BoothCard key={s.id} s={s} saved={saved.includes(s.id)} />
          ))}
        </div>
      </section>

      <section className="data-tools">
        <h3>Prototype data</h3>
        <p className="muted small">Everything is stored on this device only. Demo booths are invented and labelled DEMO.</p>
        <div className="row gap wrap">
          <button className="btn" onClick={dataTools.loadDemo}>
            Load demo data
          </button>
          <button className="btn danger-ghost" onClick={dataTools.clear}>
            Clear all data
          </button>
        </div>
      </section>
    </div>
  );
}
