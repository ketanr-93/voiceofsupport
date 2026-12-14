// ADMIN ONLY: requires the ADMIN_PASSWORD environment variable as a Bearer token.
import { put } from '@vercel/blob';
import { timingSafeEqual, createHash, randomUUID } from 'node:crypto';

const CATS = ['MLA', 'MP', 'Others'];
const KINDS = ['visit', 'statement'];
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const hash = (s) => createHash('sha256').update(s).digest();
const TOKEN =
  process.env.BLOB_READ_WRITE_TOKEN ||
  Object.entries(process.env).find(([k]) => k.endsWith('READ_WRITE_TOKEN'))?.[1];

function isAdmin(req) {
  const pw = process.env.ADMIN_PASSWORD || '';
  if (pw.length < 8) return false; // refuse to run with a missing or weak password
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  return timingSafeEqual(hash(token), hash(pw));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (!isAdmin(req)) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return res.status(401).json({ error: 'Not authorised' });
  }
  const body = req.body || {};
  if (!Array.isArray(body.entries)) return res.status(200).json({ ok: true }); // login check only
  if (body.entries.length > 500) return res.status(400).json({ error: 'Too many entries' });

  const entries = body.entries
    .map((x) => ({
      id: clean(x.id, 40) || randomUUID().slice(0, 8),
      cat: CATS.includes(x.cat) ? x.cat : 'Others',
      name: clean(x.name, 120),
      role: clean(x.role, 160),
      party: clean(x.party, 80),
      kind: KINDS.includes(x.kind) ? x.kind : 'statement',
      date: /^\d{4}-\d{2}-\d{2}$/.test(x.date || '') ? x.date : '',
    }))
    .filter((x) => x.name && x.role);

  await put('voices.json', JSON.stringify({ entries, updated: new Date().toISOString() }), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60,
  });
  res.status(200).json({ ok: true, entries });
}
