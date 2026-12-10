import { useMemo, useState } from 'react';
import { saveEvent, deleteEvent, uid } from '../store.js';
import { Icon } from '../icons.jsx';
import { splitEvents, useNow, fmtTime, fmtDay, relative, toLocalInput } from '../util.js';

function nextQuarter() {
  const d = new Date();
  d.setSeconds(0, 0);
  d.setMinutes(Math.ceil((d.getMinutes() + 1) / 15) * 15);
  return d.getTime();
}

export default function Events({ sellers, events, notify }) {
  const now = useNow(30000);
  const byId = useMemo(() => Object.fromEntries(sellers.map((s) => [s.id, s])), [sellers]);
  const visible = events.filter((e) => byId[e.boothId]);
  const { happening, upcoming, past } = splitEvents(visible, now);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', boothId: '', start: toLocalInput(nextQuarter()), duration: '30' });
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setErr('Add a title');
    if (!form.boothId) return setErr('Choose the booth');
    const start = new Date(form.start).getTime();
    if (!start) return setErr('Choose a start time');
    await saveEvent({ id: uid(), title: form.title.trim(), boothId: form.boothId, start, duration: Number(form.duration) || 30 });
    setErr('');
    setForm({ ...form, title: '' });
    setOpen(false);
    notify('Demonstration added');
  };

  const Row = ({ e, live }) => {
    const s = byId[e.boothId];
    const end = e.start + e.duration * 60000;
    const pct = live ? Math.min(100, Math.max(0, ((now - e.start) / (end - e.start)) * 100)) : 0;
    return (
      <div className={'ev-card' + (live ? ' live' : '')}>
        <a href={`#/booth/${encodeURIComponent(e.boothId)}`} className="ev-link">
          <div className="ev-time">
            <b>{fmtTime(e.start)}</b>
            <span>{fmtDay(e.start)}</span>
          </div>
          <div className="ev-main">
            <strong>{e.title}</strong>
            <div className="muted small">
              {s.name} · {e.duration} min
            </div>
            <div className="small">{live ? `Ends ${relative(end, now)}` : `Starts ${relative(e.start, now)}`}</div>
            {live && (
              <div className="progress" aria-hidden="true">
                <span style={{ width: pct + '%' }} />
              </div>
            )}
          </div>
          <Icon name="chevron" className="chev" />
        </a>
        <button
          className="icon-btn"
          aria-label="Delete demonstration"
          onClick={async () => {
            if (window.confirm('Delete this demonstration?')) {
              await deleteEvent(e.id);
              notify('Demonstration deleted');
            }
          }}
        >
          <Icon name="close" />
        </button>
      </div>
    );
  };

  return (
    <div className="page events-page">
      <div className="sec-head">
        <h1 className="h-sm">Demonstrations</h1>
        <button className="btn small-btn" onClick={() => setOpen(!open)} disabled={!sellers.length} aria-expanded={open}>
          {open ? 'Close' : <><Icon name="plus" size={18} /> Add</>}
        </button>
      </div>
      {!sellers.length && <p className="muted">Register a booth (or load demo data) before adding demonstrations.</p>}

      {open && (
        <form className="card form" onSubmit={submit}>
          <h2>Add a demonstration (for sellers)</h2>
          <label>
            Title
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Live Sadu weaving" />
          </label>
          <label>
            Booth
            <select value={form.boothId} onChange={(e) => setForm({ ...form, boothId: e.target.value })}>
              <option value="">Choose booth…</option>
              {sellers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <div className="row gap">
            <label className="grow">
              Start
              <input type="datetime-local" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
            </label>
            <label>
              Duration
              <select value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })}>
                {[15, 30, 45, 60, 90, 120].map((m) => (
                  <option key={m} value={m}>
                    {m} min
                  </option>
                ))}
              </select>
            </label>
          </div>
          {err && <p className="field-err">{err}</p>}
          <button className="btn primary block" type="submit">
            Save demonstration
          </button>
        </form>
      )}

      <section>
        <h2 className="sec-title">
          <span className="dot-live" /> Happening now
        </h2>
        {happening.length ? happening.map((e) => <Row key={e.id} e={e} live />) : <p className="muted">Nothing live right now.</p>}
      </section>
      <section>
        <h2 className="sec-title">Up next</h2>
        {upcoming.length ? upcoming.map((e) => <Row key={e.id} e={e} />) : <p className="muted">No upcoming demonstrations.</p>}
      </section>
      {past.length > 0 && (
        <details className="past">
          <summary>Finished ({past.length})</summary>
          {past.slice(0, 10).map((e) => (
            <Row key={e.id} e={e} />
          ))}
        </details>
      )}
      <p className="hint">Times use this phone's clock. The list updates automatically every 30 seconds.</p>
    </div>
  );
}
