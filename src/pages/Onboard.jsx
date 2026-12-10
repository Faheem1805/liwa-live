import { useState } from 'react';
import { CATEGORIES, saveSeller, uid } from '../store.js';
import { fileToJpeg } from '../images.js';
import { FestivalMap } from '../components.jsx';
import { Icon, CatDot } from '../icons.jsx';

const MAX_VIDEO = 15 * 1024 * 1024;

export default function Onboard({ sellers, notify }) {
  const [f, setF] = useState({
    name: '',
    nameAr: '',
    category: '',
    intro: '',
    whatsapp: '',
    instagram: '',
  });
  const [products, setProducts] = useState([{ name: '', price: '' }]);
  const [photos, setPhotos] = useState([]);
  const [panorama, setPanorama] = useState(null);
  const [video, setVideo] = useState(null);
  const [videoMsg, setVideoMsg] = useState('');
  const [loc, setLoc] = useState(null);
  const [busy, setBusy] = useState('');
  const [tried, setTried] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const addPhotos = async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    if (!files.length) return;
    setBusy(`Processing ${files.length} photo${files.length > 1 ? 's' : ''}…`);
    try {
      const out = [];
      for (const file of files) out.push(await fileToJpeg(file, 1280, 0.7));
      setPhotos((p) => [...p, ...out].slice(0, 10));
    } catch (err) {
      notify(err.message);
    } finally {
      setBusy('');
    }
  };

  const addPanorama = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy('Processing panorama…');
    try {
      setPanorama(await fileToJpeg(file, 4096, 0.7));
    } catch (err) {
      notify(err.message);
    } finally {
      setBusy('');
    }
  };

  const addVideo = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_VIDEO) {
      setVideo(null);
      setVideoMsg(`Video skipped: ${(file.size / 1048576).toFixed(1)} MB is over the 15 MB limit for this prototype. Try a shorter clip.`);
      return;
    }
    setVideo(file);
    setVideoMsg(`${file.name} (${(file.size / 1048576).toFixed(1)} MB) will be saved.`);
  };

  const updateProduct = (i, k, v) => setProducts((ps) => ps.map((p, j) => (j === i ? { ...p, [k]: v } : p)));

  const validate = () => {
    const errs = {};
    if (!f.name.trim()) errs.name = 'Business name is required';
    if (!f.category) errs.category = 'Choose a category';
    if (!f.whatsapp.trim() && !f.instagram.trim()) errs.contact = 'Add WhatsApp or Instagram so visitors can reach you after the festival';
    if (f.whatsapp.trim() && f.whatsapp.replace(/\D/g, '').length < 9) errs.contact = 'WhatsApp number looks too short';
    if (!loc) errs.loc = 'Tap the map to place your booth';
    return errs;
  };
  const errors = tried ? validate() : {};

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setTried(true);
    if (Object.keys(errs).length) {
      notify('Please fix the highlighted fields');
      setTimeout(() => document.querySelector('.field-err')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
      return;
    }
    setBusy('Saving booth…');
    const id = uid();
    try {
      await saveSeller({
        id,
        demo: false,
        name: f.name.trim(),
        nameAr: f.nameAr.trim(),
        category: f.category,
        intro: f.intro.trim(),
        products: products.filter((p) => p.name.trim()).map((p) => ({ name: p.name.trim(), price: String(p.price).trim() })),
        photos,
        panorama,
        video: video || null,
        whatsapp: f.whatsapp.trim(),
        instagram: f.instagram.trim(),
        lat: loc.lat,
        lng: loc.lng,
        createdAt: Date.now(),
      });
      notify('Booth published on this device');
      window.location.hash = `#/booth/${id}`;
    } catch (err) {
      notify('Could not save: ' + (err?.message || err));
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="page">
      <h1>Register your booth</h1>
      <p className="muted">
        Takes about 3 minutes. Visitors can find you on the map, save your booth and message you after the festival.
      </p>

      <form onSubmit={submit} className="form" noValidate>
        <section className="card">
          <h2>1 · Your business</h2>
          <label>
            Business name (English) *
            <input value={f.name} onChange={set('name')} placeholder="e.g. Umm Saeed Sadu Weaving" autoComplete="organization" />
          </label>
          {errors.name && <p className="field-err">{errors.name}</p>}
          <label>
            Name in Arabic (optional)
            <input value={f.nameAr} onChange={set('nameAr')} dir="rtl" lang="ar" placeholder="الاسم بالعربية" />
          </label>
          <fieldset>
            <legend>Category *</legend>
            <div className="cat-grid">
              {CATEGORIES.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  className={'cat-opt' + (f.category === c.id ? ' on' : '')}
                  style={{ '--c': c.color }}
                  onClick={() => setF({ ...f, category: c.id })}
                  aria-pressed={f.category === c.id}
                >
                  <CatDot color={c.color} />
                  {c.label}
                </button>
              ))}
            </div>
          </fieldset>
          {errors.category && <p className="field-err">{errors.category}</p>}
          <label>
            Short intro
            <textarea value={f.intro} onChange={set('intro')} rows={3} maxLength={400} placeholder="What you make, your story, what visitors can see at your booth" />
          </label>
        </section>

        <section className="card">
          <h2>2 · Products</h2>
          {products.map((p, i) => (
            <div className="prod-row" key={i}>
              <input value={p.name} onChange={(e) => updateProduct(i, 'name', e.target.value)} placeholder="Product name" aria-label={`Product ${i + 1} name`} />
              <input
                value={p.price}
                onChange={(e) => updateProduct(i, 'price', e.target.value.replace(/[^\d.]/g, ''))}
                inputMode="decimal"
                placeholder="AED"
                aria-label={`Product ${i + 1} price in AED`}
                className="price-in"
              />
              <button type="button" className="icon-btn" aria-label="Remove product" onClick={() => setProducts((ps) => (ps.length > 1 ? ps.filter((_, j) => j !== i) : [{ name: '', price: '' }]))}>
                <Icon name="close" />
              </button>
            </div>
          ))}
          <button type="button" className="btn ghost" onClick={() => setProducts((ps) => [...ps, { name: '', price: '' }])}>
            + Add product
          </button>
        </section>

        <section className="card">
          <h2>3 · Photos &amp; media</h2>
          <div className="row gap wrap">
            <label className="btn file-btn">
              <Icon name="camera" /> Take photo
              <input type="file" accept="image/*" capture="environment" onChange={addPhotos} hidden />
            </label>
            <label className="btn file-btn">
              <Icon name="image" /> Choose photos
              <input type="file" accept="image/*" multiple onChange={addPhotos} hidden />
            </label>
          </div>
          {photos.length > 0 && (
            <div className="thumbs">
              {photos.map((p, i) => (
                <div key={i} className="thumb">
                  <img src={p} alt={`Photo ${i + 1}`} />
                  <button type="button" aria-label="Remove photo" onClick={() => setPhotos((ps) => ps.filter((_, j) => j !== i))}>
                    <Icon name="close" size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <p className="hint">Photos are resized on your phone (max 1280 px) before saving.</p>

          <div className="media-opt">
            <div>
              <strong>360° panorama (optional)</strong>
              <p className="hint">An equirectangular photo from a 360 camera or your phone's panorama/photo-sphere mode.</p>
            </div>
            <label className="btn file-btn">
              <Icon name="globe" /> {panorama ? 'Replace' : 'Add'} 360°
              <input type="file" accept="image/*" onChange={addPanorama} hidden />
            </label>
          </div>
          {panorama && (
            <div className="pano-prev">
              <img src={panorama} alt="Panorama preview" />
              <button type="button" className="link" onClick={() => setPanorama(null)}>
                Remove panorama
              </button>
            </div>
          )}

          <div className="media-opt">
            <div>
              <strong>Short video (optional, under 15 MB)</strong>
              <p className="hint">A quick clip of your craft or booth.</p>
            </div>
            <label className="btn file-btn">
              <Icon name="video" /> {video ? 'Replace' : 'Add'} video
              <input type="file" accept="video/*" onChange={addVideo} hidden />
            </label>
          </div>
          {videoMsg && <p className={video ? 'hint' : 'field-err'}>{videoMsg}</p>}
        </section>

        <section className="card">
          <h2>4 · Stay in touch with visitors</h2>
          <label>
            WhatsApp number
            <input value={f.whatsapp} onChange={set('whatsapp')} inputMode="tel" placeholder="05X XXX XXXX or +971…" autoComplete="tel" />
          </label>
          <label>
            Instagram handle
            <input value={f.instagram} onChange={set('instagram')} placeholder="@yourshop" autoCapitalize="off" />
          </label>
          {errors.contact && <p className="field-err">{errors.contact}</p>}
        </section>

        <section className="card">
          <h2>5 · Booth location *</h2>
          <p className="hint">Tap the map where your booth is. You can tap again to move it.</p>
          <FestivalMap sellers={sellers} picker value={loc} onChange={setLoc} height={320} />
          {loc ? <p className="hint ok-txt">Placed at {loc.lat.toFixed(5)}, {loc.lng.toFixed(5)}</p> : null}
          {errors.loc && <p className="field-err">{errors.loc}</p>}
        </section>

        <button type="submit" className="btn primary block big" disabled={!!busy}>
          {busy || 'Publish my booth'}
        </button>
        <p className="hint">Saved on this device in this prototype.</p>
      </form>
      {busy && <div className="busy">{busy}</div>}
    </div>
  );
}
