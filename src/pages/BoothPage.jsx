import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  bump,
  getCounters,
  isSaved,
  toggleSaved,
  whatsappLink,
  instagramLink,
  instagramHandle,
  deleteSeller,
} from '../store.js';
import { CatBadge, DemoBadge, PanoramaView, QrCard } from '../components.jsx';
import { Icon } from '../icons.jsx';
import { fmtDay, fmtTime, splitEvents, useNow, relative } from '../util.js';

export default function BoothPage({ id, sellers, events, loaded, notify, qrThanks, dismissThanks }) {
  const seller = sellers.find((s) => s.id === id);
  const [saved, setSaved] = useState(() => isSaved(id));
  const [showQr, setShowQr] = useState(false);
  const [counters, setCounters] = useState(() => getCounters(id));
  const [slide, setSlide] = useState(0);
  const closeQr = useCallback(() => setShowQr(false), []);
  const now = useNow();

  // count a page view once per mount
  useEffect(() => {
    if (!seller) return;
    bump(id, 'views');
    setCounters(getCounters(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, !!seller]);

  const videoUrl = useMemo(() => (seller?.video instanceof Blob ? URL.createObjectURL(seller.video) : null), [seller]);
  useEffect(() => () => videoUrl && URL.revokeObjectURL(videoUrl), [videoUrl]);

  const thanks = qrThanks && (
    <div className="banner ok">
      <span>Thanks for scanning! This visit was recorded as <b>found via Liwa Live QR</b> (on this device).</span>
      <button className="x" onClick={dismissThanks} aria-label="Dismiss">
        <Icon name="close" />
      </button>
    </div>
  );

  if (!loaded) return <div className="page">Loading…</div>;
  if (!seller) {
    return (
      <div className="page">
        {thanks}
        <div className="empty">
          <Icon name="search" size={32} className="empty-ico" />
          <h2>Booth not found on this device</h2>
          <p className="muted">
            In this prototype, booth profiles are stored on the device where they were created. A shared online database
            (so any phone that scans a booth QR sees the profile) is the next step.
          </p>
          <a className="btn primary" href="#/">
            Browse booths
          </a>
        </div>
      </div>
    );
  }

  const myEvents = splitEvents(
    events.filter((e) => e.boothId === id),
    now
  );
  const ig = instagramLink(seller.instagram);
  const refresh = () => setCounters(getCounters(id));

  const onSave = () => {
    const on = toggleSaved(id);
    setSaved(on);
    refresh();
    notify(on ? 'Saved. Find it any time under Saved, even after the festival.' : 'Removed from Saved');
  };

  const onDelete = async () => {
    if (!window.confirm(`Delete "${seller.name}" and its demonstrations from this device?`)) return;
    await deleteSeller(id);
    notify('Booth deleted');
    window.location.hash = '#/';
  };

  const photos = seller.photos || [];

  return (
    <div className="page booth">
      {thanks}
      {seller.demo && (
        <div className="banner demo">
          DEMO booth with invented content and placeholder images. It is not a real seller.
        </div>
      )}

      <div className="gallery">
        {photos.length ? (
          <>
            <div
              className="gallery-track"
              onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            >
              {photos.map((p, i) => (
                <img key={i} src={p} alt={`${seller.name} photo ${i + 1}`} />
              ))}
            </div>
            {photos.length > 1 && (
              <div className="dots">
                {photos.map((_, i) => (
                  <span key={i} className={i === slide ? 'on' : ''} />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="bc-ph tall">No photos yet</div>
        )}
      </div>

      <div className="booth-side">
      <div className="booth-head">
        <h1>{seller.name}</h1>
        {seller.nameAr && (
          <div className="ar-name" dir="rtl" lang="ar">
            {seller.nameAr}
          </div>
        )}
        <div className="row wrap gap-s">
          <CatBadge id={seller.category} />
          {seller.demo && <DemoBadge />}
        </div>
      </div>

      <div className="actions">
        <button className={'btn ' + (saved ? 'saved' : 'primary')} onClick={onSave} aria-pressed={saved}>
          <Icon name="heart" filled={saved} /> {saved ? 'Saved' : 'Save booth'}
        </button>
        <a
          className="btn"
          href={whatsappLink(seller, `Hi, I found you on Liwa Live… (${seller.name}, Liwa International Festival). `)}
          target="_blank"
          rel="noopener"
          onClick={() => {
            bump(id, 'whatsapp');
            refresh();
          }}
        >
          <Icon name="chat" className="wa-ico" /> WhatsApp
        </a>
        {ig && (
          <a
            className="btn"
            href={ig}
            target="_blank"
            rel="noopener"
            onClick={() => {
              bump(id, 'instagram');
              refresh();
            }}
          >
            <Icon name="camera" /> @{instagramHandle(seller.instagram)}
          </a>
        )}
        <a className="btn" href={`#/map?focus=${encodeURIComponent(id)}`}>
          <Icon name="pin" /> On map
        </a>
      </div>
      {!seller.whatsapp && (
        <p className="hint">
          {seller.demo
            ? 'Demo booth has no real number: WhatsApp opens with the message ready so you can pick a contact.'
            : 'This seller has not added a WhatsApp number; WhatsApp opens with the message ready.'}
        </p>
      )}
      </div>

      {seller.intro && (
        <section className="card">
          <h2>About this booth</h2>
          <p className="pre">{seller.intro}</p>
        </section>
      )}

      {seller.panorama && (
        <section className="card">
          <h2>360° look inside</h2>
          <PanoramaView src={seller.panorama} />
        </section>
      )}

      {videoUrl && (
        <section className="card">
          <h2>Video</h2>
          <video src={videoUrl} controls playsInline className="video" />
        </section>
      )}

      {seller.products?.length > 0 && (
        <section className="card">
          <h2>Products</h2>
          <ul className="products">
            {seller.products.map((p, i) => (
              <li key={i}>
                <span>{p.name}</span>
                <span className="price">{p.price ? `AED ${p.price}` : 'Ask seller'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <h2>Demonstrations</h2>
        {[...myEvents.happening, ...myEvents.upcoming].length === 0 && (
          <p className="muted">No upcoming demonstrations listed.</p>
        )}
        {myEvents.happening.map((e) => (
          <div key={e.id} className="ev-row live">
            <span className="pill live">Live now</span>
            <div>
              <strong>{e.title}</strong>
              <div className="muted small">until {fmtTime(e.start + e.duration * 60000)}</div>
            </div>
          </div>
        ))}
        {myEvents.upcoming.map((e) => (
          <div key={e.id} className="ev-row">
            <span className="pill">
              {fmtDay(e.start)} {fmtTime(e.start)}
            </span>
            <div>
              <strong>{e.title}</strong>
              <div className="muted small">
                {relative(e.start, now)} · {e.duration} min
              </div>
            </div>
          </div>
        ))}
        <a className="link" href="#/events">
          Add a demonstration
        </a>
      </section>

      <section className="card seller-dash">
        <h2>Seller dashboard</h2>
        <button className="btn block" onClick={() => setShowQr(true)}>
          <Icon name="qr" /> Booth QR code &amp; printable card
        </button>
        <div className="stats">
          <div>
            <b>{counters.qr}</b>
            <span>visits via Liwa Live QR</span>
          </div>
          <div>
            <b>{counters.views}</b>
            <span>page views</span>
          </div>
          <div>
            <b>{counters.saves}</b>
            <span>saves</span>
          </div>
          <div>
            <b>{counters.whatsapp}</b>
            <span>WhatsApp taps</span>
          </div>
          {ig && (
            <div>
              <b>{counters.instagram}</b>
              <span>Instagram taps</span>
            </div>
          )}
        </div>
        <p className="hint">
          Counted on this device in this prototype; shared analytics come with the backend.
        </p>
        <button className="btn danger-ghost small-btn" onClick={onDelete}>
          Delete this booth
        </button>
      </section>

      {showQr && <QrCard seller={seller} onClose={closeQr} />}
    </div>
  );
}
