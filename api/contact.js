/**
 * POST /api/contact — receives the "Ready? Let's talk." form.
 *
 * With storage configured (recommended): the enquiry is saved, the visitor gets
 * an answer straight away, and the email to the office is sent in the
 * background — retried on failure (here, on later submissions and by the daily
 * /api/contact-retry job) so a slow or failing mail server never makes the
 * visitor wait or loses an enquiry.
 *
 * Without storage: the email is sent before replying (Google's SMTP normally
 * takes 1–3 s), and the visitor only sees success once it has been accepted.
 *
 * Either way, success is only reported once the enquiry is safely saved or
 * the email has been accepted — never before.
 */
import { waitUntil } from '@vercel/functions';
import {
  SYNC_SEND_BUDGET_MS,
  deliverEnquiry,
  enquiryId,
  hasStore,
  log,
  mailConfigured,
  overRateLimit,
  retryPending,
  saveEnquiry,
  sendEnquiryEmail,
  validateEnquiry,
} from './_lib/enquiries.js';

// Best-effort duplicate guard for the no-storage path (per warm instance).
const recentIds = new Map();
function seenRecently(id) {
  const now = Date.now();
  for (const [k, t] of recentIds) if (now - t > 10 * 60_000) recentIds.delete(k);
  if (recentIds.has(id)) return true;
  recentIds.set(id, now);
  return false;
}

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

const clientIp = (req) =>
  String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '')
    .split(',')[0]
    .trim();

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  // GET is a no-op the form uses to wake this function before the visitor presses Send.
  if (req.method === 'GET' || req.method === 'HEAD') return res.status(204).end();
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }
  if (!sameOrigin(req)) return res.status(403).json({ ok: false, error: 'forbidden' });

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  if (!body || typeof body !== 'object' || JSON.stringify(body).length > 12_000) {
    return res.status(400).json({ ok: false, error: 'bad_request' });
  }

  // Spam trap: real visitors never see or fill this field.
  if (body._honey) return res.status(200).json({ ok: true });

  const { values, errors } = validateEnquiry(body);
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, error: 'invalid', fields: errors });

  if (!mailConfigured()) {
    log('error', 'contact_not_configured', { missing: 'SMTP_USER/SMTP_PASS' });
    return res.status(503).json({ ok: false, error: 'not_configured' });
  }

  if (await overRateLimit(clientIp(req))) {
    return res.status(429).json({ ok: false, error: 'rate_limited' });
  }

  const record = { id: enquiryId(body.id), receivedAt: Date.now(), status: 'pending', attempts: 0, values };

  // 1. Preferred: save, answer now, email in the background.
  if (hasStore()) {
    try {
      const isNew = await saveEnquiry(record);
      if (!isNew) return res.status(200).json({ ok: true, id: record.id, duplicate: true });
      log('info', 'enquiry_saved', { id: record.id });
      waitUntil(
        deliverEnquiry(record.id)
          .then(() => retryPending({ limit: 3 }))
          .catch((err) => log('error', 'background_delivery_crashed', { id: record.id, error: err.message }))
      );
      return res.status(202).json({ ok: true, id: record.id, delivery: 'queued' });
    } catch (err) {
      // Storage unavailable: fall through and send directly instead.
      log('error', 'enquiry_save_failed', { id: record.id, error: err.message });
    }
  }

  // 2. No storage (or it failed): send now, succeed only if the mail server accepts it.
  if (seenRecently(record.id)) return res.status(200).json({ ok: true, id: record.id, duplicate: true });
  try {
    const started = Date.now();
    await sendEnquiryEmail(record, SYNC_SEND_BUDGET_MS);
    log('info', 'enquiry_emailed', { id: record.id, attempts: 1, ms: Date.now() - started, mode: 'direct' });
    return res.status(200).json({ ok: true, id: record.id, delivery: 'sent' });
  } catch (err) {
    recentIds.delete(record.id); // let the visitor try again
    log('error', 'enquiry_email_failed', { id: record.id, error: err.message, mode: 'direct', enquiry: values });
    return res.status(502).json({ ok: false, error: 'send_failed' });
  }
}
