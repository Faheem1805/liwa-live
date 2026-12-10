import { createStore, get, set, del, values, clear } from 'idb-keyval';

const sellerStore = createStore('liwa-live-sellers', 'sellers');
const eventStore = createStore('liwa-live-events', 'events');

const SAVED_KEY = 'liwalive.saved';
const COUNTERS_KEY = 'liwalive.counters';

export const FESTIVAL_CENTER = [22.9797, 53.7862]; // Moreeb Dune (Tal Moreeb), per Wikipedia coordinates

export const CATEGORIES = [
  { id: 'crafts', label: 'Crafts', ar: 'حرف يدوية', icon: '🧺', color: '#C8553D' },
  { id: 'food', label: 'Food & dates', ar: 'تمور وأطعمة', icon: '🌴', color: '#8A5A2B' },
  { id: 'perfume', label: 'Perfume & oud', ar: 'عطور وعود', icon: '🪔', color: '#7A3E6B' },
  { id: 'textiles', label: 'Textiles', ar: 'منسوجات', icon: '🧵', color: '#1F6F78' },
  { id: 'art', label: 'Art', ar: 'فنون', icon: '🎨', color: '#2E5AAC' },
  { id: 'other', label: 'Other', ar: 'أخرى', icon: '🛍️', color: '#5B6472' },
];

export function category(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ---- change notifications ----
const listeners = new Set();
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit() {
  listeners.forEach((fn) => fn());
}

// ---- sellers (IndexedDB) ----
export async function getSellers() {
  const all = await values(sellerStore);
  return all.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}
export function getSeller(id) {
  return get(id, sellerStore);
}
export async function saveSeller(seller) {
  await set(seller.id, seller, sellerStore);
  emit();
}
export async function deleteSeller(id) {
  await del(id, sellerStore);
  const evs = await values(eventStore);
  for (const e of evs) if (e.boothId === id) await del(e.id, eventStore);
  emit();
}

// ---- events / demonstrations (IndexedDB) ----
export async function getEvents() {
  const all = await values(eventStore);
  return all.sort((a, b) => a.start - b.start);
}
export async function saveEvent(ev) {
  await set(ev.id, ev, eventStore);
  emit();
}
export async function deleteEvent(id) {
  await del(id, eventStore);
  emit();
}

export async function clearAll() {
  await clear(sellerStore);
  await clear(eventStore);
  localStorage.removeItem(SAVED_KEY);
  localStorage.removeItem(COUNTERS_KEY);
  emit();
}

// ---- saved booths (localStorage) ----
function readJSON(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
export function getSaved() {
  return readJSON(SAVED_KEY, []);
}
export function isSaved(id) {
  return getSaved().includes(id);
}
export function toggleSaved(id) {
  const saved = getSaved();
  const on = !saved.includes(id);
  const next = on ? [id, ...saved] : saved.filter((x) => x !== id);
  localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  if (on) bump(id, 'saves');
  emit();
  return on;
}

// ---- per-booth counters (localStorage, this device only) ----
export function getCounters(id) {
  const all = readJSON(COUNTERS_KEY, {});
  return { views: 0, qr: 0, saves: 0, whatsapp: 0, instagram: 0, ...(all[id] || {}) };
}
export function bump(id, key) {
  const all = readJSON(COUNTERS_KEY, {});
  const c = all[id] || {};
  c[key] = (c[key] || 0) + 1;
  all[id] = c;
  localStorage.setItem(COUNTERS_KEY, JSON.stringify(all));
}

// ---- QR arrival detection (runs once at startup) ----
// Booth QR links look like: <origin><path>?src=qr#/booth/<id>
export function consumeQrVisit() {
  const search = new URLSearchParams(window.location.search);
  const hash = window.location.hash || '';
  const [hashPath, hashQs] = hash.replace(/^#/, '').split('?');
  const hashQuery = new URLSearchParams(hashQs || '');
  const fromQr = search.get('src') === 'qr' || hashQuery.get('src') === 'qr';
  const m = hashPath.match(/^\/booth\/([^/]+)/);
  if (!fromQr || !m) return null;
  const id = decodeURIComponent(m[1]);
  bump(id, 'qr');
  // Strip ?src=qr so a refresh does not count the visit twice.
  search.delete('src');
  const qs = search.toString();
  window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + '#/booth/' + m[1]);
  return id;
}

export function boothUrl(id, fromQr = false) {
  const base = window.location.origin + window.location.pathname;
  return base + (fromQr ? '?src=qr' : '') + '#/booth/' + encodeURIComponent(id);
}

// ---- contact helpers ----
export function waNumber(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.length === 10 && d.startsWith('05')) d = '971' + d.slice(1); // UAE mobile 05x xxx xxxx
  return d;
}
export function whatsappLink(seller, text) {
  const n = waNumber(seller.whatsapp);
  const msg = encodeURIComponent(text || `Hi, I found you on Liwa Live (Liwa International Festival): ${seller.name}. `);
  return n ? `https://wa.me/${n}?text=${msg}` : `https://wa.me/?text=${msg}`;
}
export function instagramHandle(raw) {
  return String(raw || '')
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .replace(/\/.*$/, '');
}
export function instagramLink(raw) {
  const h = instagramHandle(raw);
  return h ? `https://instagram.com/${h}` : '';
}
