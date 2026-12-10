import { useCallback, useEffect, useState } from 'react';
import { getSellers, getEvents, subscribe, consumeQrVisit, clearAll } from './store.js';
import { loadDemoData } from './demo.js';
import Home from './pages/Home.jsx';
import MapPage from './pages/MapPage.jsx';
import BoothPage from './pages/BoothPage.jsx';
import Onboard from './pages/Onboard.jsx';
import Saved from './pages/Saved.jsx';
import Events from './pages/Events.jsx';
import About from './pages/About.jsx';
import { ThemeToggle } from './components.jsx';
import { Icon } from './icons.jsx';

// Runs once when the module loads: records a QR arrival and cleans the URL.
const qrArrival = consumeQrVisit();

function parseHash() {
  const h = window.location.hash.replace(/^#/, '') || '/';
  const [path, qs] = h.split('?');
  return { parts: path.split('/').filter(Boolean).map(decodeURIComponent), query: new URLSearchParams(qs || '') };
}

export default function App() {
  const [route, setRoute] = useState(parseHash);
  const [sellers, setSellers] = useState([]);
  const [events, setEvents] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState('');
  const [qrThanks, setQrThanks] = useState(qrArrival);

  const refresh = useCallback(async () => {
    const [s, e] = await Promise.all([getSellers(), getEvents()]);
    setSellers(s);
    setEvents(e);
    setLoaded(true);
  }, []);

  useEffect(() => {
    refresh();
    return subscribe(refresh);
  }, [refresh]);

  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const notify = useCallback((msg) => setToast(msg), []);

  const dataTools = {
    loadDemo: async () => {
      await loadDemoData();
      notify('Demo booths loaded (clearly marked DEMO)');
    },
    clear: async () => {
      if (!window.confirm('Delete all booths, events, saved booths and counters on this device?')) return;
      await clearAll();
      notify('All data on this device cleared');
    },
  };

  const [page, arg] = route.parts;
  const ctx = { sellers, events, loaded, notify, dataTools };
  let content;
  switch (page) {
    case undefined:
      content = <Home {...ctx} />;
      break;
    case 'map':
      content = <MapPage {...ctx} focusId={route.query.get('focus')} />;
      break;
    case 'booth':
      content = (
        <BoothPage
          key={arg}
          {...ctx}
          id={arg}
          qrThanks={qrThanks === arg}
          dismissThanks={() => setQrThanks(null)}
        />
      );
      break;
    case 'onboard':
      content = <Onboard {...ctx} />;
      break;
    case 'saved':
      content = <Saved {...ctx} />;
      break;
    case 'events':
      content = <Events {...ctx} />;
      break;
    case 'about':
      content = <About {...ctx} />;
      break;
    default:
      content = (
        <div className="page">
          <h1>Page not found</h1>
          <a className="btn primary" href="#/">
            Go home
          </a>
        </div>
      );
  }

  const tab = page || 'home';
  const tabs = [
    { id: 'home', href: '#/', icon: 'home', label: 'Discover' },
    { id: 'map', href: '#/map', icon: 'map', label: 'Map' },
    { id: 'events', href: '#/events', icon: 'clock', label: 'Events' },
    { id: 'saved', href: '#/saved', icon: 'heart', label: 'Saved' },
    { id: 'onboard', href: '#/onboard', icon: 'plus', label: 'Sell' },
  ];

  return (
    <div className="app">
      <header className="topbar no-print">
        <a href="#/" className="brand" aria-label="Liwa Live home">
          <span className="logo" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="30" height="30">
              <rect width="64" height="64" rx="14" fill="#12355B" />
              <path d="M6 46 Q22 30 34 40 T58 36 V58 H6Z" fill="#E9C98F" />
              <circle cx="44" cy="20" r="8" fill="#C8553D" />
            </svg>
          </span>
          <span>
            Liwa <b>Live</b>
          </span>
        </a>
        <div className="top-actions">
          <ThemeToggle />
          <a href="#/about" className={'about-link' + (tab === 'about' ? ' on' : '')}>
            About
          </a>
        </div>
      </header>
      <main>{content}</main>
      <nav className="tabbar no-print" aria-label="Main">
        {tabs.map((t) => (
          <a key={t.id} href={t.href} aria-current={tab === t.id || (t.id === 'home' && tab === 'booth') ? 'page' : undefined} className={tab === t.id || (t.id === 'home' && tab === 'booth') ? 'on' : ''}>
            <Icon name={t.icon} size={22} className="ti" />
            <span>{t.label}</span>
          </a>
        ))}
      </nav>
      {toast && (
        <div className="toast no-print" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
