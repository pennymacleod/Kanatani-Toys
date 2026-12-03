// Add Stock page: "Waiting stock lists". Pieces artists sent through the Tally
// stock list form wait here (as archived Square items) until Penny approves them.
// Approve = a new choice on the artist's till button with price, stock and photo.
import { useState } from 'react';
import { TILL_BUTTONS } from '../lib/tillArtists';

const FORM_URL = 'https://tally.so/r/X5WzQL';
const norm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Best guess at the artist's till button from the name they typed.
function guessButton(artist) {
  const a = norm(artist);
  if (!a) return '';
  const hit = TILL_BUTTONS.find(b => norm(b.name) === a)
    || TILL_BUTTONS.find(b => norm(b.name).includes(a) || a.includes(norm(b.name)))
    || TILL_BUTTONS.find(b => a.split(' ').some(w => w.length > 2 && norm(b.name).split(' ').includes(w)));
  return hit ? hit.label : '';
}

export default function WaitingStock({ pass }) {
  const [pieces, setPieces] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const post = async (body) => {
    const r = await fetch('/api/admin/stock-lists', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pass, ...body }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Something went wrong');
    return d;
  };
  const patch = (id, p) => setPieces(cur => cur.map(x => x.id === id ? { ...x, ...p } : x));

  async function load() {
    setBusy(true); setMsg(null);
    try {
      const d = await post({ action: 'list' });
      setPieces(d.pieces.map(p => ({ ...p, button: guessButton(p.artist) })));
    } catch (e) { setMsg({ bad: true, text: e.message }); }
    finally { setBusy(false); }
  }

  async function approve(p) {
    patch(p.id, { busy: true, err: null });
    try {
      const d = await post({ action: 'approve', id: p.id, button: p.button, name: p.name, price: p.price, qty: p.qty });
      setPieces(cur => cur.filter(x => x.id !== p.id));
      setMsg({ text: `On the till: ${d.label}`, notes: [
        ...(d.notes || []),
        ...(d.online ? [`${p.artist} wants “${p.name}” online too. Tell Claude to put it on the website.`] : []),
      ] });
    } catch (e) { patch(p.id, { busy: false, err: e.message }); }
  }

  async function remove(p) {
    if (!window.confirm(`Remove “${p.name}” from the waiting list? It won’t go on the till.`)) return;
    patch(p.id, { busy: true, err: null });
    try { await post({ action: 'remove', id: p.id }); setPieces(cur => cur.filter(x => x.id !== p.id)); }
    catch (e) { patch(p.id, { busy: false, err: e.message }); }
  }

  return (
    <div className="as-till">
      <h2>Waiting stock lists</h2>
      <p>Pieces artists sent with the stock list form. Check each one, pick their till button, then tap <b>Approve</b> to put it on the till with its photo, price and stock. Nothing goes on the till until you approve it.</p>
      <p className="as-note">Form to send artists: <a href={FORM_URL} target="_blank" rel="noreferrer">{FORM_URL}</a></p>
      {msg && <div className={`as-msg${msg.bad ? ' bad' : ''}`}>{msg.text}{(msg.notes || []).map((n, i) => <div key={i} className="as-note">{n}</div>)}</div>}
      {!pieces ? (
        <button type="button" className="as-btn" onClick={load} disabled={busy}>{busy ? 'Loading…' : 'Show waiting stock lists'}</button>
      ) : (
        <>
          {pieces.length === 0 && <p className="as-note">Nothing waiting right now.</p>}
          <div className="as-kt">
            {pieces.map(p => (
              <div key={p.id} className="as-ktrow as-wait">
                <div className="as-cam">{p.image ? <img src={p.image} alt="" /> : <span>📷</span>}</div>
                <div className="as-ktinfo">
                  <b>{p.artist || 'Unknown artist'}</b>{p.instagram ? <span className="as-note"> · {p.instagram}</span> : null}
                  <label>Piece<input value={p.name} onChange={e => patch(p.id, { name: e.target.value })} /></label>
                  <div className="as-wait-nums">
                    <label>£<input inputMode="decimal" value={p.price} onChange={e => patch(p.id, { price: e.target.value })} /></label>
                    <label>How many<input inputMode="numeric" value={p.qty} onChange={e => patch(p.id, { qty: e.target.value })} /></label>
                  </div>
                  <label>Till button
                    <select value={p.button} onChange={e => patch(p.id, { button: e.target.value })}>
                      <option value="">Pick their button…</option>
                      {TILL_BUTTONS.map(b => <option key={b.label} value={b.label}>{b.label}</option>)}
                    </select>
                  </label>
                  <span className="as-note">{p.online ? 'They’d like it sold online too.' : 'Shop only.'}{p.notes ? ` Note: ${p.notes}` : ''}</span>
                  {p.err && <span className="as-note" style={{ color: '#D8352A' }}>{p.err}</span>}
                  <div className="as-ktvar">
                    <button type="button" onClick={() => approve(p)} disabled={p.busy || !p.button}>{p.busy ? '…' : 'Approve'}</button>
                    <button type="button" className="sold" onClick={() => remove(p)} disabled={p.busy}>Remove</button>
                  </div>
                  {!p.button && <span className="as-note">No till button for them yet? Add them to the till list first.</span>}
                </div>
              </div>
            ))}
          </div>
          <button type="button" className="as-choice-add" onClick={load} disabled={busy}>{busy ? 'Loading…' : '↻ Refresh'}</button>
        </>
      )}
    </div>
  );
}
