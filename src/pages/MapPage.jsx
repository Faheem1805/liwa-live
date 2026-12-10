import { useState } from 'react';
import { FestivalMap } from '../components.jsx';
import { CATEGORIES } from '../store.js';

export default function MapPage({ sellers, loaded, dataTools, focusId }) {
  const [cat, setCat] = useState('all');
  const shown = sellers.filter((s) => cat === 'all' || s.category === cat);
  const h = typeof window !== 'undefined' ? Math.max(360, window.innerHeight - 250) : 480;
  return (
    <div className="page page-map">
      <div className="sec-head">
        <h1 className="h-sm">Festival map</h1>
        <span className="muted small">{shown.length} booths</span>
      </div>
      <div className="chips">
        <button className={'chip' + (cat === 'all' ? ' on' : '')} onClick={() => setCat('all')}>
          All
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className={'chip' + (cat === c.id ? ' on' : '')} style={{ '--c': c.color }} onClick={() => setCat(c.id)}>
            {c.icon} {c.label}
          </button>
        ))}
      </div>
      <FestivalMap sellers={shown} focusId={focusId} height={h} />
      {loaded && sellers.length === 0 && (
        <div className="empty slim">
          <p>No booths placed yet.</p>
          <div className="row gap center">
            <a className="btn primary" href="#/onboard">
              Register a booth
            </a>
            <button className="btn" onClick={dataTools.loadDemo}>
              Load demo data
            </button>
          </div>
        </div>
      )}
      <p className="muted small">
        Booth positions are set by sellers by tapping the map. The festival site location is approximate; the official site
        plan is not used in this prototype.
      </p>
    </div>
  );
}
