// Webhook for the Tally form "Kanatani Toys stock list" (artists fill it in).
// Tally posts each finished form here (/api/stock-list?k=<secret>). Every piece
// is parked in Square as a waiting item; nothing goes on the till or the website
// until Penny presses Approve on the Add Stock page.
import { webhookKeyOk, parseSubmission, parkPiece } from '../../lib/stockForm';

export const config = { maxDuration: 60, api: { bodyParser: { sizeLimit: '1mb' } } };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!webhookKeyOk(req.query?.k)) return res.status(401).json({ error: 'Not allowed' });
  if (!process.env.SQUARE_ACCESS_TOKEN) return res.status(500).json({ error: 'Square key missing' });
  if (req.body?.eventType && req.body.eventType !== 'FORM_RESPONSE') return res.status(200).json({ ok: true, skipped: true });

  const sub = parseSubmission(req.body);
  if (!sub.pieces.length) return res.status(200).json({ ok: true, pieces: 0 });

  const results = await Promise.all(sub.pieces.map(p => parkPiece(sub, p).catch(e => ({ error: e.message, piece: p.name }))));
  const failed = results.filter(r => r.error);
  // A 500 makes Tally retry later; the Square idempotency key stops doubles.
  res.status(failed.length === results.length ? 500 : 200).json({ ok: failed.length === 0, parked: results.length - failed.length, failed });
}
