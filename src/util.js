import { useEffect, useState } from 'react';
import { category } from './store.js';

const MIN = 60 * 1000;

export function eventStatus(ev, now = Date.now()) {
  const end = ev.start + ev.duration * MIN;
  if (now >= ev.start && now < end) return 'now';
  if (now < ev.start) return 'next';
  return 'past';
}

export function splitEvents(events, now = Date.now()) {
  const happening = [];
  const upcoming = [];
  const past = [];
  for (const e of events) {
    const s = eventStatus(e, now);
    (s === 'now' ? happening : s === 'next' ? upcoming : past).push(e);
  }
  upcoming.sort((a, b) => a.start - b.start);
  past.sort((a, b) => b.start - a.start);
  return { happening, upcoming, past };
}

export function fmtTime(ts) {
  return new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}
export function fmtDay(ts) {
  const d = new Date(ts);
  const today = new Date();
  const tomorrow = new Date(Date.now() + 864e5);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function relative(ts, now = Date.now()) {
  const diff = Math.round((ts - now) / MIN);
  const abs = Math.abs(diff);
  const txt = abs < 60 ? `${abs} min` : `${Math.floor(abs / 60)} h ${abs % 60 ? (abs % 60) + ' min' : ''}`.trim();
  return diff >= 0 ? `in ${txt}` : `${txt} ago`;
}

export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

export function toLocalInput(ts) {
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function matchesSearch(s, q) {
  if (!q) return true;
  const c = category(s.category);
  const hay = [s.name, s.nameAr, s.intro, c.label, c.ar, ...(s.products || []).map((p) => p.name)].join(' ').toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w));
}
