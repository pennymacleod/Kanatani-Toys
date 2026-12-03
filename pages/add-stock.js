// Private Add Stock page for Penny and Hiro (not in the menu, not indexed).
// Take a photo, cut the background off (done in the browser, the photo isn't
// sent anywhere else), fill in the details, and it goes straight into Square.
import { useEffect, useRef, useState } from 'react';
import Layout from '../components/Layout';
import WaitingStock from '../components/WaitingStock';
import { TILL_BUTTONS } from '../lib/tillArtists';
import { STOCK_LISTS } from '../lib/stockLists';
import { SHIRTS, TSHIRT_SIZES } from '../lib/tshirts';
import { ONLINE_ITEMS, TILL_PIECES } from '../lib/onlineItems';
import { TILL_ARTISTS } from '../lib/tillArtists';
import { RESTOCK, RESTOCK_UNTIL, KT_SOFUBI, SET_SOLD } from '../lib/restock';

const PASS_KEY = 'kt-add-stock-pass';
const CUTOUT_LIB = 'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1/+esm';

function loadImage(src) {
  return new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });
}

// Shrink a photo so it uploads quickly (long side max 1600px), white behind.
async function toJpeg(src, max = 1600) {
  const img = await loadImage(src);
  const s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.88);
}

// Put a cut-out on a white square with a little space around it.
async function cutoutOnWhite(blob, size = 1400) {
  const url = URL.createObjectURL(blob);
  const img = await loadImage(url);
  const t = document.createElement('canvas');
  t.width = img.width; t.height = img.height;
  const tg = t.getContext('2d');
  tg.drawImage(img, 0, 0);
  const { data } = tg.getImageData(0, 0, t.width, t.height);
  let x0 = t.width, y0 = t.height, x1 = 0, y1 = 0;
  for (let y = 0; y < t.height; y++) for (let x = 0; x < t.width; x++) {
    if (data[(y * t.width + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  URL.revokeObjectURL(url);
  if (x1 <= x0 || y1 <= y0) throw new Error('Nothing found in the photo');
  const w = x1 - x0, h = y1 - y0;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, size, size);
  const s = (size * 0.86) / Math.max(w, h);
  g.drawImage(t, x0, y0, w, h, (size - w * s) / 2, (size - h * s) / 2, w * s, h * s);
  return c.toDataURL('image/jpeg', 0.9);
}

let cutoutFn = null;
async function getCutout() {
  if (cutoutFn) return cutoutFn;
  const load = new Function('u', 'return import(u)');
  const mod = await load(CUTOUT_LIB);
  cutoutFn = mod.removeBackground || mod.default;
  return cutoutFn;
}

async function photoFromFile(file) {
  const dataUrl = await new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = bad; r.readAsDataURL(file); });
  const jpg = await toJpeg(dataUrl);
  try {
    const remove = await getCutout();
    const blob = await remove(jpg, { model: 'isnet_quint8', output: { format: 'image/png' } });
    return await cutoutOnWhite(blob);
  } catch { return jpg; }
}

const EMPTY = { name: '', price: '', quantity: '1', categoryId: '', description: '', online: true, artist: '', underArtist: true };
const NUMBERED = TILL_BUTTONS.map(b => b.label);

export default function AddStock() {
  const [pass, setPass] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [cats, setCats] = useState([]);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const [original, setOriginal] = useState(null);
  const [cut, setCut] = useState(null);
  const [useCut, setUseCut] = useState(true);
  const [cutting, setCutting] = useState(false);
  const [cutErr, setCutErr] = useState(null);

  const [form, setForm] = useState(EMPTY);
  const [added, setAdded] = useState([]);
  const fileRef = useRef();
  const [listArtist, setListArtist] = useState('');
  const [rows, setRows] = useState([]);
  const [listBusy, setListBusy] = useState(false);
  const [listMsg, setListMsg] = useState(null);

  // Our own sofubi (KT Sofubi on the till): photos + counted stock.
  const [kt, setKt] = useState(null);
  const [ktBusy, setKtBusy] = useState(false);
  const [ktMsg, setKtMsg] = useState(null);
  const patchKt = (id, patch) => setKt(cur => cur.map(it => it.id === id ? { ...it, ...patch } : it));
  const patchKtVar = (itemId, vid, patch) => setKt(cur => cur.map(it => it.id !== itemId ? it : { ...it, variations: it.variations.map(v => v.id === vid ? { ...v, ...patch } : v) }));

  async function loadKt() {
    setKtBusy(true); setKtMsg(null);
    try {
      const r = await fetch('/api/admin/sofubi-check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pass }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Couldn’t load them');
      setKt(d.items || []);
    } catch (e) { setKtMsg({ bad: true, text: e.message }); }
    finally { setKtBusy(false); }
  }

  async function ktPhoto(it, file) {
    if (!file) return;
    patchKt(it.id, { photoBusy: true, err: null });
    try {
      const img = await photoFromFile(file);
      const r = await fetch('/api/admin/add-photo', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pass, objectId: it.id, name: it.name, image: img }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Photo didn’t save');
      patchKt(it.id, { image: img, photoBusy: false });
    } catch (e) { patchKt(it.id, { photoBusy: false, err: e.message }); }
  }

  // Pieces wrongly showing SOLD (lib/restock.js): put back in stock.
  const [reBusy, setReBusy] = useState(false);
  const [reMsg, setReMsg] = useState(null);
  async function restock() {
    setReBusy(true); setReMsg(null);
    try {
      const r = await fetch('/api/admin/restock', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pass }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Didn’t work');
      setReMsg({ text: 'Done:', notes: d.notes || [] });
      if (kt) loadKt();
    } catch (e) { setReMsg({ bad: true, text: e.message }); }
    finally { setReBusy(false); }
  }

  // Shop sofubi into the KT Sofubi category (lib/restock.js KT_SOFUBI).
  const [catBusy, setCatBusy] = useState(false);
  const [catMsg, setCatMsg] = useState(null);
  async function intoKt() {
    setCatBusy(true); setCatMsg(null);
    try {
      const r = await fetch('/api/admin/sofubi-category', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pass }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Didn’t work');
      setCatMsg({ text: 'Done:', notes: d.notes || [] });
      if (kt) loadKt();
    } catch (e) { setCatMsg({ bad: true, text: e.message }); }
    finally { setCatBusy(false); }
  }

  async function ktCount(it, v, qty) {
    patchKtVar(it.id, v.id, { busy: true });
    patchKt(it.id, { err: null });
    try {
      const r = await fetch('/api/admin/sofubi-stock', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pass, variationId: v.id, qty }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Didn’t save');
      patchKtVar(it.id, v.id, { busy: false, tracked: true, count: qty });
    } catch (e) { patchKtVar(it.id, v.id, { busy: false }); patchKt(it.id, { err: e.message }); }
  }

  async function ktCountAll() {
    const todo = kt.flatMap(it => it.variations.filter(v => !v.tracked).map(v => [it, v]));
    for (const [it, v] of todo) await ktCount(it, v, 1);
  }

  function pickListArtist(v) {
    setListArtist(v); setListMsg(null);
    const plain = v.replace(/^\d+\s+/, '');
    const preset = STOCK_LISTS[plain];
    setRows(preset ? preset.map(r => ({ ...r, done: false })) : [{ name: '', price: '', qty: '1', done: false }]);
  }
  const setRow = (i, k) => (e) => setRows(rows.map((r, j) => j === i ? { ...r, [k]: e.target.value } : r));
  const patchRow = (i, patch) => setRows(cur => cur.map((r, j) => j === i ? { ...r, ...patch } : r));

  async function rowPhoto(i, file) {
    if (!file) return;
    patchRow(i, { photoBusy: true, photoErr: null });
    const img = await photoFromFile(file);
    const r = rows[i];
    if (r.done && r.id) {
      try {
        const res = await fetch('/api/admin/add-photo', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: pass, objectId: r.id, name: r.name, image: img }) });
        const d = await res.json();
        if (!res.ok) throw new Error(d.error || 'Photo didn’t save');
        patchRow(i, { img, photoBusy: false });
      } catch (e) { patchRow(i, { photoBusy: false, photoErr: e.message }); }
    } else {
      patchRow(i, { img, photoBusy: false });
    }
  }

  async function addList() {
    setListBusy(true); setListMsg(null);
    const next = [...rows]; let ok = 0; const problems = [];
    for (let i = 0; i < next.length; i++) {
      const r = next[i];
      if (r.done || !r.name.trim()) continue;
      try {
        const res = await fetch('/api/admin/add-item', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: pass, name: r.name, price: r.price, quantity: r.qty, artist: listArtist, underArtist: true, image: r.img || null }) });
        const d = await res.json();
        if (!res.ok) throw new Error(d.error || 'Something went wrong');
        next[i] = { ...r, done: true, id: d.id }; ok++;
        (d.notes || []).forEach(n => problems.push(`${r.name}: ${n}`));
      } catch (e) {
        problems.push(`${r.name}: ${e.message}`);
        if (/permission|read|find the/i.test(e.message)) break;
      }
      setRows([...next]);
    }
    setListMsg({ bad: ok === 0, text: ok ? `Added ${ok} piece${ok === 1 ? '' : 's'} under ${listArtist}.` : 'Nothing was added.', notes: problems });
    setListBusy(false);
  }

  const [btnBusy, setBtnBusy] = useState(false);
  const [btnMsg, setBtnMsg] = useState(null);

  async function makeButtons() {
    setBtnBusy(true); setBtnMsg(null);
    try {
      const buttons = TILL_BUTTONS.map(b => ({ name: b.label, colour: b.colour }));
      const r = await fetch('/api/admin/artist-buttons', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pass, buttons }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Something went wrong');
      const bits = [];
      if (d.made) bits.push(`made ${d.made} new`);
      if (d.renamed) bits.push(`renamed ${d.renamed}`);
      if (d.removed) bits.push(`took ${d.removed} off the till`);
      setBtnMsg({ text: bits.length ? `Done: ${bits.join(', ')}.` : 'The till buttons are already up to date.', notes: d.notes });
    } catch (e) { setBtnMsg({ bad: true, text: e.message }); }
    finally { setBtnBusy(false); }
  }

  const [teeBusy, setTeeBusy] = useState(false);
  const [teeMsg, setTeeMsg] = useState(null);

  async function setupTshirts(force = false) {
    setTeeBusy(true); setTeeMsg(null);
    try {
      const r = await fetch('/api/admin/setup-tshirts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pass, force }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Something went wrong');
      setTeeMsg({ text: force ? 'Done! T-shirt stock is set to the numbers above.' : 'Done! The t-shirts are in Square with stock tracking on.', notes: d.report });
    } catch (e) { setTeeMsg({ bad: true, text: e.message }); }
    finally { setTeeBusy(false); }
  }

  const [onBusy, setOnBusy] = useState(false);
  const [onMsg, setOnMsg] = useState(null);
  async function setupOnline() {
    setOnBusy(true); setOnMsg(null);
    try {
      const r = await fetch('/api/admin/setup-online-items', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pass }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Something went wrong');
      setOnMsg({ text: 'Done! They\u2019re in Square, on the website and on the till.', notes: d.report });
    } catch (e) { setOnMsg({ bad: true, text: e.message }); }
    finally { setOnBusy(false); }
  }

  async function unlock(p) {
    setBusy(true); setMsg(null);
    try {
      const r = await fetch('/api/admin/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: p }) });
      const d = await r.json();
      if (!r.ok) { const err = new Error(d.error || 'Could not open'); err.quiet = d.quiet; throw err; }
      setCats(d.categories || []); setUnlocked(true);
      if (p) { try { localStorage.setItem(PASS_KEY, p); } catch {} }
    } catch (e) {
      if (!e.quiet) setMsg({ bad: true, text: e.message });
      if (p) { try { localStorage.removeItem(PASS_KEY); } catch {} }
    } finally { setBusy(false); }
  }

  useEffect(() => {
    // Penny's private link (?k=...) opens it with nothing to type.
    let p = null;
    try { p = new URLSearchParams(window.location.search).get('k'); } catch {}
    if (!p) { try { p = localStorage.getItem(PASS_KEY); } catch {} }
    // With nothing saved here, still try: the server's saved cookie may open it.
    if (p) setPass(p);
    unlock(p || '');
  }, []);

  async function onPhoto(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setCut(null); setCutErr(null); setUseCut(true); setMsg(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const jpg = await toJpeg(reader.result);
      setOriginal(jpg);
      setCutting(true);
      try {
        const remove = await getCutout();
        const blob = await remove(jpg, { model: 'isnet_quint8', output: { format: 'image/png' } });
        setCut(await cutoutOnWhite(blob));
      } catch (err) {
        setCutErr('Couldn’t cut around this one, so the photo will be used as it is.');
        setUseCut(false);
      } finally { setCutting(false); }
    };
    reader.readAsDataURL(f);
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const image = useCut && cut ? cut : original;
    try {
      const r = await fetch('/api/admin/add-item', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pass, ...form, name: form.artist && !form.underArtist ? `${form.artist} – ${form.name}` : form.name, underArtist: !!(form.artist && form.underArtist), image }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Something went wrong');
      setAdded([{ name: d.name, img: image, notes: d.notes || [] }, ...added]);
      setMsg({ text: `Added “${d.name}” to Square.`, notes: d.notes });
      setForm({ ...EMPTY, categoryId: form.categoryId, artist: form.artist, underArtist: form.underArtist });
      setOriginal(null); setCut(null);
      if (fileRef.current) fileRef.current.value = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setMsg({ bad: true, text: err.message });
    } finally { setBusy(false); }
  }

  const shown = useCut && cut ? cut : original;

  return (
    <Layout title="Add stock — Kanatani Toys" path="/add-stock" noindex>
      <section className="floor textpage addstock">
        <div className="wrap">
          <div className="sheet">
            <span className="kicker">カナタニ · PRIVATE</span>
            <h1 className="big">Add stock</h1>
            {false && unlocked && (
              <p className="as-note">This device remembers the password. <button type="button" className="as-link" onClick={() => { try { localStorage.removeItem(PASS_KEY); } catch {} fetch('/api/admin/forget', { method: 'POST' }).catch(() => {}); setUnlocked(false); setPass(''); }}>Forget it here</button></p>
            )}

            {msg && (
              <div className={`as-msg${msg.bad ? ' bad' : ''}`}>
                {msg.text}
                {(msg.notes || []).map((n, i) => <div key={i} className="as-note">{n}</div>)}
              </div>
            )}

            {!unlocked ? (
              <form onSubmit={(e) => { e.preventDefault(); unlock(pass); }} className="as-form">
                <label>Password
                  <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
                </label>
                <button className="as-btn" disabled={busy || !pass}>{busy ? 'Checking…' : 'Open'}</button>
              </form>
            ) : (
              <form onSubmit={submit} className="as-form">
                <label className="as-photo">
                  <span>1. Photo</span>
                  <input ref={fileRef} type="file" accept="image/*" onChange={onPhoto} />
                </label>

                {original && (
                  <div className="as-preview">
                    <img src={shown} alt="" />
                    {cutting && <div className="as-note">Cutting around it… (the first one takes a little longer)</div>}
                    {cutErr && <div className="as-note">{cutErr}</div>}
                    {cut && (
                      <div className="as-choice">
                        <button type="button" className={useCut ? 'on' : ''} onClick={() => setUseCut(true)}>Cut out</button>
                        <button type="button" className={!useCut ? 'on' : ''} onClick={() => setUseCut(false)}>Photo as it is</button>
                      </div>
                    )}
                  </div>
                )}

                <label>Artist (optional)
                  <select value={form.artist} onChange={set('artist')}>
                    <option value="">Not an artist piece</option>
                    {NUMBERED.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </label>
                {form.artist && (
                  <label className="as-check"><input type="checkbox" checked={form.underArtist} onChange={set('underArtist')} /> Put it under {form.artist}’s till button</label>
                )}
                <label>2. Name<input value={form.name} onChange={set('name')} required placeholder="e.g. PICOCO AFTERGLOW sofubi" /></label>
                <div className="as-row">
                  <label>Price (£)<input type="number" inputMode="decimal" step="0.01" min="0.01" value={form.price} onChange={set('price')} required /></label>
                  <label>How many<input type="number" inputMode="numeric" step="1" min="0" value={form.quantity} onChange={set('quantity')} required /></label>
                </div>
                {!(form.artist && form.underArtist) && (<>
                <label>Category
                  <select value={form.categoryId} onChange={set('categoryId')}>
                    <option value="">No category</option>
                    {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </label>
                <label>Description (optional)<textarea rows={3} value={form.description} onChange={set('description')} /></label>
                <label className="as-check"><input type="checkbox" checked={form.online} onChange={set('online')} /> Show it on the website too</label>
                </>)}

                <button className="as-btn" disabled={busy || cutting || !form.name || !form.price}>
                  {busy ? 'Adding…' : 'Add to Square'}
                </button>
              </form>
            )}

            {unlocked && <WaitingStock pass={pass} />}

            {unlocked && RESTOCK.length > 0 && new Date().toISOString().slice(0, 10) <= RESTOCK_UNTIL && (
              <div className="as-till">
                <h2>Put these back in stock</h2>
                <p>These show SOLD but are still in the shop. One tap puts each back to 1 on the till and the website. Anything that still has stock is left alone. The same tap marks the sold ones at the bottom as 0 on the till.</p>
                <ul style={{ margin: '0 0 14px', paddingLeft: 20 }}>
                  {RESTOCK.map(r => <li key={r.label}><b>{r.label}</b> → {r.qty}</li>)}
                  {SET_SOLD.map(r => <li key={r.label}><b>{r.label}</b> → 0</li>)}
                </ul>
                {reMsg && <div className={`as-msg${reMsg.bad ? ' bad' : ''}`}>{reMsg.text}{(reMsg.notes || []).map((n, i) => <div key={i} className="as-note">{n}</div>)}</div>}
                <button type="button" className="as-btn" onClick={restock} disabled={reBusy}>{reBusy ? 'Working…' : 'Put these back in stock'}</button>
              </div>
            )}

            {unlocked && KT_SOFUBI.length > 0 && (
              <div className="as-till">
                <h2>Put these in KT Sofubi</h2>
                <p>Adds each one to the KT Sofubi category, so it comes up when you tap the Kanatani Sofubi tile on the till. Safe to press again.</p>
                <ul style={{ margin: '0 0 14px', paddingLeft: 20 }}>
                  {KT_SOFUBI.map(r => <li key={r.label}><b>{r.label}</b></li>)}
                </ul>
                {catMsg && <div className={`as-msg${catMsg.bad ? ' bad' : ''}`}>{catMsg.text}{(catMsg.notes || []).map((n, i) => <div key={i} className="as-note">{n}</div>)}</div>}
                <button type="button" className="as-btn" onClick={intoKt} disabled={catBusy}>{catBusy ? 'Working…' : 'Put these in KT Sofubi'}</button>
              </div>
            )}

            {unlocked && (
              <div className="as-till">
                <h2>Our sofubi: photos & counting</h2>
                <p>Everything in the Kanatani Sofubi category on the till. Tap 📷 to give a piece its photo (it shows on the till and the website). <b>Count it</b> sets it to 1, so when it sells on the till it goes to 0 and shows SOLD OUT on the website by itself. <b>Sold</b> sets it to 0 by hand.</p>
                {ktMsg && <div className={`as-msg${ktMsg.bad ? ' bad' : ''}`}>{ktMsg.text}</div>}
                {!kt ? (
                  <button type="button" className="as-btn" onClick={loadKt} disabled={ktBusy}>{ktBusy ? 'Loading…' : 'Show our sofubi'}</button>
                ) : (
                  <>
                    <p className="as-note">
                      {kt.length} pieces · {kt.filter(it => !it.image).length} need a photo · {kt.reduce((n, it) => n + it.variations.filter(v => !v.tracked).length, 0)} not counted yet
                    </p>
                    {kt.some(it => it.variations.some(v => !v.tracked)) && (
                      <button type="button" className="as-btn" onClick={ktCountAll} style={{ marginBottom: 12 }}>Count all the uncounted ones as 1</button>
                    )}
                    <div className="as-kt">
                      {kt.map(it => (
                        <div key={it.id} className={`as-ktrow${!it.image ? ' nophoto' : ''}`}>
                          <label className="as-cam" title="Add a photo">
                            {it.image ? <img src={it.image} alt="" /> : <span>{it.photoBusy ? '…' : '📷'}</span>}
                            <input type="file" accept="image/*" onChange={(e) => ktPhoto(it, e.target.files?.[0])} />
                          </label>
                          <div className="as-ktinfo">
                            <b>{it.name}</b>
                            {it.variations.map(v => (
                              <div key={v.id} className="as-ktvar">
                                <span>{it.variations.length > 1 ? `${v.name} · ` : ''}{v.price != null ? `£${(v.price / 100).toFixed(2)}` : 'no price'} · {v.tracked ? (v.count > 0 ? `${v.count} left` : 'SOLD') : 'not counted'}</span>
                                {!v.tracked && <button type="button" onClick={() => ktCount(it, v, 1)} disabled={v.busy}>{v.busy ? '…' : 'Count it'}</button>}
                                {v.tracked && v.count > 0 && <button type="button" className="sold" onClick={() => ktCount(it, v, 0)} disabled={v.busy}>{v.busy ? '…' : 'Sold'}</button>}
                                {v.tracked && v.count === 0 && <button type="button" onClick={() => ktCount(it, v, 1)} disabled={v.busy}>{v.busy ? '…' : 'Back in: 1'}</button>}
                              </div>
                            ))}
                            {it.photoBusy && <span className="as-note">Cutting around it…</span>}
                            {it.err && <span className="as-note">{it.err}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                    <button type="button" className="as-choice-add" onClick={loadKt} disabled={ktBusy}>{ktBusy ? 'Loading…' : '↻ Refresh the list'}</button>
                  </>
                )}
              </div>
            )}

            {unlocked && (
              <div className="as-till">
                <h2>Artist pieces on the till (and online)</h2>
                <p>Adds each piece as a choice on the artist's till button, with its price and stock count, so tapping the button shows how many are left and every sale counts for that artist. Pieces marked "also online" sell on the website too. Safe to press again: stock is only set the first time.</p>
                <ul style={{ margin: '0 0 14px', paddingLeft: 20 }}>
                  {TILL_PIECES.flatMap(a => a.pieces.map(p => {
                    const n = TILL_ARTISTS.findIndex(x => x === a.artist);
                    return <li key={a.artist + p.name}><b>{String(n + 1).padStart(2, '0')} {a.artist}</b> → {p.name} £{p.price} · {p.stock} to start{p.online ? ' · also online' : ''}</li>;
                  }))}
                  {ONLINE_ITEMS.map(p => <li key={p.name}><b>{p.name}</b> £{p.price} · {p.stock} in stock</li>)}
                </ul>
                {onMsg && <div className={`as-msg${onMsg.bad ? ' bad' : ''}`}>{onMsg.text}{(onMsg.notes || []).map((n, i) => <div key={i} className="as-note">{n}</div>)}</div>}
                <button type="button" className="as-btn" onClick={setupOnline} disabled={onBusy}>{onBusy ? 'Working…' : 'Put artist pieces on the website & till'}</button>
              </div>
            )}

            {unlocked && (
              <div className="as-till">
                <h2>T-shirts in Square</h2>
                <p>Puts the website's t-shirts into Square: sizes S, M and L at their price, stock tracking on, shown online. Safe to press again: it never resets stock after a sale.</p>
                <ul style={{ margin: '0 0 14px', paddingLeft: 20 }}>
                  {SHIRTS.map(s => <li key={s.slug}><b>{s.name}</b> £{s.price} · {TSHIRT_SIZES.map(z => `${z} ${s.stock?.[z] || 0}`).join(' · ')}</li>)}
                </ul>
                {teeMsg && <div className={`as-msg${teeMsg.bad ? ' bad' : ''}`}>{teeMsg.text}{(teeMsg.notes || []).map((n, i) => <div key={i} className="as-note">{n}</div>)}</div>}
                <button type="button" className="as-btn" onClick={() => setupTshirts(false)} disabled={teeBusy}>{teeBusy ? 'Working…' : 'Set up the T-shirts in Square'}</button>
                <button type="button" className="as-btn" onClick={() => setupTshirts(true)} disabled={teeBusy} style={{ marginTop: 10, background: 'var(--orange)' }}>{teeBusy ? 'Working…' : 'Reset T-shirt stock to these numbers'}</button>
              </div>
            )}

            {unlocked && (
              <div className="as-till">
                <h2>Artist buttons for the till</h2>
                <p>One button per artist, with their number. On the till, tap the artist and type the price. They don't show on the website.</p>
                <div className="as-tiles">
                  {TILL_BUTTONS.map(b => (
                    <div key={b.label} className="as-tile" style={{ background: '#' + b.colour }}>
                      <span>{b.name}</span><b>{b.number}</b>
                    </div>
                  ))}
                </div>
                {btnMsg && <div className={`as-msg${btnMsg.bad ? ' bad' : ''}`}>{btnMsg.text}{(btnMsg.notes || []).map((n, i) => <div key={i} className="as-note">{n}</div>)}</div>}
                <button type="button" className="as-btn" onClick={makeButtons} disabled={btnBusy}>{btnBusy ? 'Updating…' : 'Update the till buttons'}</button>
              </div>
            )}

            {unlocked && (
              <div className="as-till">
                <h2>Add a list under an artist's button</h2>
                <p>For a whole delivery at once. Photos can be added afterwards.</p>
                <label>Artist
                  <select value={listArtist} onChange={(e) => pickListArtist(e.target.value)}>
                    <option value="">Choose an artist</option>
                    {NUMBERED.map(a => <option key={a} value={a}>{a}{STOCK_LISTS[a.replace(/^\d+\s+/, '')] ? ' (list ready)' : ''}</option>)}
                  </select>
                </label>
                {listArtist && (
                  <>
                    <div className="as-list">
                      <div className="as-lrow as-lhead"><span>Photo</span><span>Piece</span><span>£</span><span>How many</span></div>
                      {rows.map((r, i) => (
                        <div key={i} className={`as-lrow${r.done ? ' done' : ''}`}>
                          <label className="as-cam" title="Add a photo">
                            {r.img ? <img src={r.img} alt="" /> : <span>{r.photoBusy ? '…' : '📷'}</span>}
                            <input type="file" accept="image/*" onChange={(e) => rowPhoto(i, e.target.files?.[0])} />
                          </label>
                          <input value={r.name} onChange={setRow(i, 'name')} disabled={r.done} />
                          <input type="number" inputMode="decimal" step="0.01" value={r.price} onChange={setRow(i, 'price')} disabled={r.done} />
                          <input type="number" inputMode="numeric" step="1" min="0" value={r.qty} onChange={setRow(i, 'qty')} disabled={r.done} />
                        </div>
                      ))}
                      {rows.some(r => r.photoErr) && rows.filter(r => r.photoErr).map((r, i) => <div key={'e' + i} className="as-note">{r.name}: {r.photoErr}</div>)}
                    </div>
                    <p className="as-note">Tap 📷 to add a photo. It works before or after you add the list.</p>
                    <button type="button" className="as-choice-add" onClick={() => setRows([...rows, { name: '', price: '', qty: '1', done: false }])}>+ Another piece</button>
                    {listMsg && (
                      <div className={`as-msg${listMsg.bad ? ' bad' : ''}`}>{listMsg.text}
                        {(listMsg.notes || []).map((n, i) => <div key={i} className="as-note">{n}</div>)}
                      </div>
                    )}
                    <button type="button" className="as-btn" onClick={addList} disabled={listBusy || !rows.some(r => !r.done && r.name.trim())}>
                      {listBusy ? 'Adding…' : `Add these under ${listArtist}`}
                    </button>
                  </>
                )}
              </div>
            )}

            {added.length > 0 && (
              <div className="as-added">
                <h2>Added this time</h2>
                {added.map((a, i) => (
                  <div key={i} className="as-item">{a.img && <img src={a.img} alt="" />}<span>{a.name}</span></div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
