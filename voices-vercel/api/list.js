// PUBLIC: anyone can read the list. No login.
import { list } from '@vercel/blob';

export default async function handler(req, res) {
  try {
    const { blobs } = await list({ prefix: 'voices.json', limit: 1 });
    let entries = [];
    if (blobs.length) {
      const r = await fetch(blobs[0].url + '?t=' + Date.now());
      entries = (await r.json()).entries || [];
    }
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=300');
    res.status(200).json({ entries });
  } catch (e) {
    res.status(500).json({ error: 'Could not load the list' });
  }
}
