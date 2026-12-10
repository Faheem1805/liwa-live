import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import QRCode from 'qrcode';
import pannellumUrl from 'pannellum/build/pannellum.js?url';
import 'pannellum/build/pannellum.css';
import { FESTIVAL_CENTER, category, boothUrl } from './store.js';
import { Icon, CatDot } from './icons.jsx';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function pinIcon(cat, selected = false) {
  return L.divIcon({
    className: 'pin-wrap',
    html: `<div class="pin${selected ? ' pin-selected' : ''}" style="--pin:${cat.color}"><span class="pin-dot"></span></div>`,
    iconSize: [40, 48],
    iconAnchor: [20, 46],
    popupAnchor: [0, -42],
  });
}

const pickIcon = L.divIcon({
  className: 'pin-wrap',
  html: `<div class="pin pin-pick" style="--pin:#12355B"><span class="pin-dot"></span></div>`,
  iconSize: [40, 48],
  iconAnchor: [20, 46],
});

/**
 * Leaflet map. Shows booth markers; in picker mode a tap sets `value`.
 */
export function FestivalMap({ sellers = [], picker = false, value, onChange, focusId, height = 420 }) {
  const elRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const pickRef = useRef(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const map = L.map(elRef.current, { zoomControl: true, tap: true }).setView(
      value ? [value.lat, value.lng] : FESTIVAL_CENTER,
      value ? 16 : 14
    );
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    if (picker) {
      map.on('click', (e) => onChangeRef.current?.({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) }));
    }
    mapRef.current = map;
    const t = setTimeout(() => map.invalidateSize(), 150);
    return () => {
      clearTimeout(t);
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // booth markers
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();
    let focusMarker = null;
    sellers.forEach((s) => {
      if (typeof s.lat !== 'number') return;
      const cat = category(s.category);
      const m = L.marker([s.lat, s.lng], { icon: pinIcon(cat, s.id === focusId), interactive: !picker, title: s.name });
      if (!picker) {
        const thumb = s.photos?.[0] ? `<img src="${s.photos[0]}" alt="" class="pop-img"/>` : '';
        m.bindPopup(
          `<div class="pop">${thumb}<div class="pop-body"><strong>${esc(s.name)}</strong>${
            s.nameAr ? `<div dir="rtl" lang="ar" class="pop-ar">${esc(s.nameAr)}</div>` : ''
          }<div class="pop-cat"><span class="cat-dot" style="--c:${cat.color}"></span> ${esc(cat.label)}${s.demo ? ' · <b class="demo-txt">DEMO</b>' : ''}</div><a class="pop-btn" href="#/booth/${encodeURIComponent(
            s.id
          )}">Open booth</a></div></div>`,
          { minWidth: 200, maxWidth: 240 }
        );
      }
      m.addTo(layer);
      if (s.id === focusId) focusMarker = m;
    });
    if (focusMarker && mapRef.current) {
      mapRef.current.setView(focusMarker.getLatLng(), 17);
      focusMarker.openPopup();
    }
  }, [sellers, picker, focusId]);

  // picker marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !picker) return;
    if (pickRef.current) {
      pickRef.current.remove();
      pickRef.current = null;
    }
    if (value) pickRef.current = L.marker([value.lat, value.lng], { icon: pickIcon }).addTo(map);
  }, [value, picker]);

  return (
    <div className="map-shell" style={{ height }}>
      <div ref={elRef} className="map" />
      <div className="map-note">Approximate location · Tal Moreeb, Liwa</div>
    </div>
  );
}

// ---- Pannellum 360 viewer (loaded on demand as a classic script) ----
let pannellumPromise;
function loadPannellum() {
  if (window.pannellum) return Promise.resolve(window.pannellum);
  if (!pannellumPromise) {
    pannellumPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = pannellumUrl;
      s.onload = () => (window.pannellum ? resolve(window.pannellum) : reject(new Error('pannellum missing')));
      s.onerror = () => reject(new Error('Failed to load 360 viewer'));
      document.head.appendChild(s);
    });
  }
  return pannellumPromise;
}

export function PanoramaView({ src }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('360');
  const [error, setError] = useState('');

  useEffect(() => {
    if (mode !== '360') return;
    let viewer;
    let host;
    let cancelled = false;
    loadPannellum()
      .then((p) => {
        if (cancelled || !ref.current) return;
        host = document.createElement('div');
        host.style.width = '100%';
        host.style.height = '100%';
        ref.current.appendChild(host);
        viewer = p.viewer(host, {
          type: 'equirectangular',
          panorama: src,
          autoLoad: true,
          showFullscreenCtrl: true,
          compass: false,
          hfov: 100,
        });
        viewer.on('error', () => {
          setError('This device could not render the 360° view, showing the flat panorama instead.');
          setMode('flat');
        });
      })
      .catch(() => {
        setError('360° viewer unavailable, showing the flat panorama instead.');
        setMode('flat');
      });
    return () => {
      cancelled = true;
      try {
        viewer?.destroy();
      } catch {
        /* ignore */
      }
      host?.remove();
    };
  }, [src, mode]);

  return (
    <div className="pano">
      <div className="seg">
        <button type="button" aria-pressed={mode === '360'} className={mode === '360' ? 'on' : ''} onClick={() => { setError(''); setMode('360'); }}>360° view</button>
        <button type="button" aria-pressed={mode === 'flat'} className={mode === 'flat' ? 'on' : ''} onClick={() => setMode('flat')}>Flat panorama</button>
      </div>
      {mode === '360' ? (
        <div key="v360" ref={ref} className="pano-viewer" />
      ) : (
        <div key="flat" className="pano-flat" tabIndex={0} aria-label="Panorama, scroll sideways">
          <img src={src} alt="Booth panorama" />
        </div>
      )}
      {error && <p className="hint">{error}</p>}
      <p className="hint">Drag to look around.</p>
    </div>
  );
}

// ---- QR code ----
export function useQr(id) {
  const [dataUrl, setDataUrl] = useState('');
  const url = useMemo(() => boothUrl(id, true), [id]);
  useEffect(() => {
    QRCode.toDataURL(url, { width: 600, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#12355B', light: '#ffffff' } })
      .then(setDataUrl)
      .catch(() => setDataUrl(''));
  }, [url]);
  return { url, dataUrl };
}

export function QrCard({ seller, onClose }) {
  const { url, dataUrl } = useQr(seller.id);
  const cat = category(seller.category);
  const closeRef = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Booth QR card" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-inner">
        <div className="print-card">
          <div className="pc-brand">Liwa Live</div>
          <div className="pc-name">{seller.name}</div>
          {seller.nameAr && (
            <div className="pc-ar" dir="rtl" lang="ar">
              {seller.nameAr}
            </div>
          )}
          <div className="pc-cat">
            {cat.label}
          </div>
          {dataUrl ? <img className="pc-qr" src={dataUrl} alt="QR code for this booth" /> : <div className="pc-qr ph">Generating…</div>}
          <div className="pc-cta">Scan to see our products, save this booth and message us after the festival</div>
          <div className="pc-cta" dir="rtl" lang="ar">
            امسح الرمز لحفظ الركن والتواصل معنا بعد المهرجان
          </div>
          <div className="pc-url">{url}</div>
          {seller.demo && <div className="pc-demo">DEMO booth, not a real seller</div>}
        </div>
        <div className="row gap no-print">
          <button className="btn primary" onClick={() => window.print()}>
            <Icon name="print" /> Print
          </button>
          {dataUrl && (
            <a className="btn" href={dataUrl} download={`liwa-live-qr-${seller.id}.png`}>
              <Icon name="download" /> PNG
            </a>
          )}
          <button className="btn ghost" onClick={onClose} ref={closeRef}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function CatBadge({ id }) {
  const c = category(id);
  return (
    <span className="badge" style={{ '--c': c.color }}>
      <CatDot color={c.color} /> {c.label}
    </span>
  );
}

export function DemoBadge() {
  return <span className="badge demo">DEMO</span>;
}

const THEME_KEY = 'liwa-live-theme';

function systemTheme() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function savedTheme() {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === 'dark' || t === 'light' ? t : null;
  } catch {
    return null;
  }
}

// Sun/moon button that flips data-theme on <html>. The initial value is set by the
// inline script in index.html before first paint; with no saved choice it follows the system.
export function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || savedTheme() || systemTheme());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0e1520' : '#12355B');
  }, [theme]);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => {
      if (!savedTheme()) setTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const next = theme === 'dark' ? 'light' : 'dark';
  const toggle = () => {
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage unavailable: still switch for this visit */
    }
    setTheme(next);
  };

  const label = next === 'dark' ? 'Switch to dark mode' : 'Switch to light mode';
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label={label} title={label}>
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
        </svg>
      )}
    </button>
  );
}
