/**
 * GET /api/contact-retry — re-sends any saved enquiry whose email hasn't gone
 * out yet. Run daily by Vercel Cron (vercel.json), and also safe to open by
 * hand. Requires `Authorization: Bearer <CRON_SECRET>`, which Vercel Cron adds
 * automatically once CRON_SECRET is set.
 */
import { hasStore, log, mailConfigured, retryPending } from './_lib/enquiries.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ ok: false, error: 'unauthorized' });
  }
  if (!hasStore() || !mailConfigured()) {
    return res.status(503).json({ ok: false, error: 'not_configured', store: hasStore(), mail: mailConfigured() });
  }
  try {
    const summary = await retryPending({ limit: 25, olderThanMs: 0 });
    log('info', 'contact_retry_run', summary);
    return res.status(200).json({ ok: true, ...summary });
  } catch (err) {
    log('error', 'contact_retry_failed', { error: err.message });
    return res.status(500).json({ ok: false, error: 'retry_failed' });
  }
}
