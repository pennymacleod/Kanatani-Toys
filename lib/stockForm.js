// Server-only: artists' stock lists from the Tally form "Kanatani Toys stock list"
// (Penny's Tally, form X5WzQL, Dec 2026). Each submitted piece is parked in
// Square as an ARCHIVED, hidden item called "WAITING STOCK – Artist – piece"
// (archived = not on the till, hidden = not on the website), with the photo
// and the details. The Add Stock page lists them under "Waiting stock lists";
// Approve adds the piece to the artist's till button and deletes the waiting item.
import crypto from 'crypto';
import { square } from './squareAdmin';

export const WAITING_PREFIX = 'WAITING STOCK';

// The webhook URL carries a secret key (?k=…); only its SHA-256 is stored here.
// The full URL is set on the Tally form's webhook. To change it, make a new
// key, put its SHA-256 here and update the webhook in Tally.
const WEBHOOK_KEY_SHA256 = '3fec1508beddcccf80933aaec317fc011ac1b09678fcd5351d6835456c295a1c';

export function webhookKeyOk(k) {
  if (typeof k !== 'string' || !k) return false;
  const g = crypto.createHash('sha256').update(k).digest();
  return crypto.timingSafeEqual(g, Buffer.from(WEBHOOK_KEY_SHA256, 'hex'));
}

// Tally webhook body → { artist, instagram, email, notes, submissionId, pieces: [...] }
// Questions are matched by their titles ("Piece 3 – price (£)" etc.).
export function parseSubmission(body) {
  const data = body?.data || {};
  const fields = Array.isArray(data.fields) ? data.fields : [];
  const text = (f) => {
    if (!f) return '';
    const v = f.value;
    if (Array.isArray(v) && f.options) return v.map(id => f.options.find(o => o.id === id)?.text).filter(Boolean).join(', ');
    if (v == null) return '';
    return String(v).trim();
  };
  const find = (re) => fields.find(f => re.test(String(f.label || '')));
  const out = {
    submissionId: data.submissionId || data.responseId || body?.eventId || crypto.randomUUID(),
    artist: text(find(/^artist name$/i)),
    instagram: text(find(/^instagram$/i)),
    email: text(find(/^email$/i)),
    notes: text(find(/anything else/i)),
    pieces: [],
  };
  for (let n = 1; n <= 20; n++) {
    const by = (word) => fields.find(f => new RegExp(`^piece ${n}\\b.*${word}`, 'i').test(String(f.label || '')));
    const name = text(by('name'));
    if (!name) continue;
    const photo = by('photo');
    const files = Array.isArray(photo?.value) ? photo.value : [];
    out.pieces.push({
      n,
      name,
      qty: Math.max(0, Math.floor(Number(text(by('how many'))) || 0)),
      price: Number(String(text(by('price'))).replace(/[^0-9.]/g, '')) || 0,
      online: /^yes/i.test(text(by('online'))),
      photoUrl: files[0]?.url || null,
    });
  }
  return out;
}

// What's kept in the waiting item's description (base64, so Square leaves it alone).
export const packInfo = (o) => Buffer.from(JSON.stringify(o)).toString('base64');
export function unpackInfo(s) {
  try { return JSON.parse(Buffer.from(String(s || '').trim(), 'base64').toString('utf8')); } catch { return null; }
}

export async function uploadImageFromUrl(objectId, title, url, primary = false) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`photo download failed (${r.status})`);
  const type = r.headers.get('content-type') || 'image/jpeg';
  if (!/^image\/(jpeg|png|gif|webp|heic)/i.test(type)) throw new Error(`not a photo (${type})`);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > 15 * 1024 * 1024) throw new Error('photo too big (over 15 MB)');
  const ext = /png/i.test(type) ? 'png' : /gif/i.test(type) ? 'gif' : 'jpg';
  const form = new FormData();
  form.append('request', JSON.stringify({
    idempotency_key: crypto.randomUUID(),
    object_id: objectId,
    ...(primary ? { is_primary: true } : {}),
    image: { type: 'IMAGE', id: '#img', image_data: { name: title.slice(0, 250) } },
  }));
  form.append('image_file', new Blob([buf], { type }), `photo.${ext}`);
  await square('/v2/catalog/images', { method: 'POST', body: form });
}

// Park one piece in Square as a waiting (archived, hidden) item.
export async function parkPiece(sub, piece) {
  const title = `${WAITING_PREFIX} – ${sub.artist || 'Unknown artist'} – ${piece.name}`.slice(0, 255);
  const info = {
    v: 1, artist: sub.artist, instagram: sub.instagram, email: sub.email, notes: sub.notes,
    piece: piece.name, qty: piece.qty, price: piece.price, online: piece.online,
    sub: sub.submissionId, at: new Date().toISOString(),
  };
  const key = crypto.createHash('sha256').update(`${sub.submissionId}:${piece.n}`).digest('hex').slice(0, 40);
  const made = await square('/v2/catalog/object', {
    method: 'POST',
    body: {
      idempotency_key: `stock-${key}`,
      object: {
        type: 'ITEM', id: '#waiting',
        item_data: {
          name: title,
          description: packInfo(info),
          is_archived: true,
          ecom_visibility: 'HIDDEN',
          variations: [{
            type: 'ITEM_VARIATION', id: '#wv',
            item_variation_data: {
              name: 'Waiting',
              pricing_type: 'FIXED_PRICING',
              price_money: { amount: Math.round(piece.price * 100), currency: 'GBP' },
            },
          }],
        },
      },
    },
  });
  const item = made.catalog_object;
  let photoNote = null;
  if (piece.photoUrl) {
    try { await uploadImageFromUrl(item.id, title, piece.photoUrl, true); }
    catch (e) { photoNote = e.message; }
  }
  return { id: item.id, title, photoNote };
}
