// Private (Add Stock page): the artists' waiting stock lists.
// { action: 'list' }  → waiting pieces with photo and details
// { action: 'approve', id, button, name, price, qty } → adds the piece as a choice
//     on the artist's till button ("45 Ben Rider"), with price, stock and photo,
//     then deletes the waiting item
// { action: 'remove', id } → deletes the waiting item
import crypto from 'crypto';
import { guard, square, explain } from '../../../lib/squareAdmin';
import { SQUARE_LOCATION_ID } from '../../../lib/squareLocation';
import { WAITING_PREFIX, unpackInfo, uploadImageFromUrl } from '../../../lib/stockForm';

export const config = { maxDuration: 60 };

const key = () => crypto.randomUUID();
const isWaiting = (o) => o?.type === 'ITEM' && !o.is_deleted && String(o.item_data?.name || '').startsWith(WAITING_PREFIX);

async function imageUrls(ids) {
  if (!ids.length) return {};
  const r = await square('/v2/catalog/batch-retrieve', { method: 'POST', body: { object_ids: ids } });
  return Object.fromEntries((r.objects || []).filter(o => o.type === 'IMAGE').map(o => [o.id, o.image_data?.url]));
}

async function listWaiting() {
  const items = [];
  let cursor;
  do {
    const r = await square('/v2/catalog/search-catalog-items', {
      method: 'POST',
      body: { text_filter: WAITING_PREFIX, archived_state: 'ARCHIVED_STATE_ALL', limit: 100, ...(cursor ? { cursor } : {}) },
    });
    items.push(...(r.items || []).filter(isWaiting));
    cursor = r.cursor;
  } while (cursor && items.length < 300);
  const urls = await imageUrls([...new Set(items.flatMap(i => i.item_data?.image_ids || []))]);
  return items.map(i => {
    const info = unpackInfo(i.item_data?.description) || {};
    const v = i.item_data?.variations?.[0]?.item_variation_data;
    return {
      id: i.id,
      artist: info.artist || '',
      instagram: info.instagram || '',
      email: info.email || '',
      notes: info.notes || '',
      name: info.piece || String(i.item_data.name).split(' – ').slice(2).join(' – '),
      qty: info.qty ?? 1,
      price: info.price ?? (v?.price_money?.amount ? v.price_money.amount / 100 : 0),
      online: !!info.online,
      at: info.at || i.updated_at,
      image: (i.item_data?.image_ids || []).map(id => urls[id]).find(Boolean) || null,
    };
  }).sort((a, b) => String(a.at).localeCompare(String(b.at)));
}

async function findButton(label) {
  const r = await square('/v2/catalog/search', {
    method: 'POST',
    body: { object_types: ['ITEM'], query: { exact_query: { attribute_name: 'name', attribute_value: label } }, limit: 5 },
  });
  return (r.objects || []).find(o => !o.is_deleted && (o.item_data?.name || '').trim() === label.trim()) || null;
}

async function approve({ id, button, name, price, qty }) {
  const title = String(name || '').trim();
  const pence = Math.round(Number(price) * 100);
  const count = Math.floor(Number(qty));
  if (!title) throw Object.assign(new Error('Give the piece a name.'), { user: true });
  if (!Number.isFinite(pence) || pence <= 0) throw Object.assign(new Error('Give it a price.'), { user: true });
  if (!Number.isFinite(count) || count < 0) throw Object.assign(new Error('Give a number in stock (0 or more).'), { user: true });

  const waiting = (await square(`/v2/catalog/object/${encodeURIComponent(id)}`)).object;
  if (!isWaiting(waiting)) throw Object.assign(new Error('That waiting piece has gone (already approved or removed?).'), { user: true });
  const item = await findButton(String(button || ''));
  if (!item) throw Object.assign(new Error(`Couldn’t find the “${button}” button in Square. Press “Update the till buttons” first.`), { user: true });

  const made = await square('/v2/catalog/object', {
    method: 'POST',
    body: {
      idempotency_key: key(),
      object: {
        type: 'ITEM_VARIATION', id: '#piece', present_at_all_locations: true,
        item_variation_data: {
          item_id: item.id, name: title, pricing_type: 'FIXED_PRICING',
          price_money: { amount: pence, currency: 'GBP' }, track_inventory: true,
        },
      },
    },
  });
  const v = made.catalog_object;
  const notes = [];
  try {
    await square('/v2/inventory/changes/batch-create', {
      method: 'POST',
      body: {
        idempotency_key: key(),
        changes: [{ type: 'PHYSICAL_COUNT', physical_count: {
          catalog_object_id: v.id, location_id: SQUARE_LOCATION_ID, quantity: String(count),
          state: 'IN_STOCK', occurred_at: new Date().toISOString(),
        } }],
      },
    });
  } catch (e) { notes.push(`The stock count didn’t save (${explain(e)}). Set it in Square.`); }

  const imgId = waiting.item_data?.image_ids?.[0];
  if (imgId) {
    try {
      const url = (await imageUrls([imgId]))[imgId];
      if (url) await uploadImageFromUrl(v.id, title, url);
    } catch (e) { notes.push(`Added without the photo (${e.message}).`); }
  }

  await square(`/v2/catalog/object/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => notes.push('The waiting copy couldn’t be cleared; press Remove on it.'));
  const info = unpackInfo(waiting.item_data?.description) || {};
  return { ok: true, label: `${button} → ${title}`, online: !!info.online, notes };
}

export default async function handler(req, res) {
  if (!(await guard(req, res))) return;
  const { action } = req.body || {};
  try {
    if (action === 'list') return res.status(200).json({ ok: true, pieces: await listWaiting() });
    if (action === 'approve') return res.status(200).json(await approve(req.body));
    if (action === 'remove') {
      const id = String(req.body.id || '');
      const o = (await square(`/v2/catalog/object/${encodeURIComponent(id)}`)).object;
      if (!isWaiting(o)) return res.status(400).json({ error: 'That isn’t a waiting piece.' });
      await square(`/v2/catalog/object/${encodeURIComponent(id)}`, { method: 'DELETE' });
      return res.status(200).json({ ok: true });
    }
    res.status(400).json({ error: 'Unknown action.' });
  } catch (err) {
    res.status(err.user ? 400 : 502).json({ error: err.user ? err.message : explain(err) });
  }
}
