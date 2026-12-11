/**
 * Contact-form backend shared by /api/contact and /api/contact-retry.
 *
 * Flow: validate → save the enquiry → reply to the visitor → email it to the
 * office in the background, retrying until it is delivered. Nothing here is
 * sent to the browser: credentials come from Vercel environment variables.
 *
 * Environment variables (Vercel → Project → Settings → Environment Variables):
 *   SMTP_USER      required  Mailbox that sends the email, e.g. office@vytalismedia.com
 *   SMTP_PASS      required  Its app password (Google: an App Password, not the login password)
 *   SMTP_HOST      optional  Default smtp.gmail.com (Google Workspace)
 *   SMTP_PORT      optional  Default 465 (TLS)
 *   MAIL_FROM      optional  Default "Vytalis Media website <SMTP_USER>"
 *   CONTACT_TO     optional  Default office@vytalismedia.com
 *   KV_REST_API_URL / KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL / _TOKEN)
 *                  recommended  Upstash Redis (Vercel Marketplace). Enables saving every
 *                               enquiry, replying before the email is sent, and retries.
 *   CRON_SECRET    recommended  Protects /api/contact-retry (Vercel Cron sends it).
 */
import { randomUUID } from 'node:crypto';
import nodemailer from 'nodemailer';

export const OFFICE_EMAIL = 'office@vytalismedia.com';
const SUBJECT = 'New strategy call enquiry — Vytalis Media website';
const RECORD_TTL_S = 60 * 60 * 24 * 90; // keep enquiries 90 days
const MAX_ATTEMPTS = 8;
const SEND_BUDGET_MS = 9000; // longest we keep a visitor waiting when we can't queue
const RATE_LIMIT = 8; // submissions per IP per hour (only with storage)

export const GOALS = [
  'More online sales',
  'More qualified leads',
  'Better ads & creatives',
  'UGC & video production',
  'A website that converts',
  'Shopify development & CRO',
  'Something else',
];

/* ------------------------------------------------------------------ logging */

export function log(level, event, data = {}) {
  const line = JSON.stringify({ level, event, ...data, at: new Date().toISOString() });
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

/* --------------------------------------------------------------- validation */

const clean = (v, max) =>
  String(v ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);

/** Same rules as the form in the browser, enforced again here. */
export function validateEnquiry(body) {
  const v = {
    name: clean(body.name, 120).replace(/[\r\n]+/g, ' '),
    email: clean(body.email, 254).replace(/[\r\n]+/g, ''),
    whatsapp: clean(body.whatsapp, 32),
    website: clean(body.website, 300),
    goal: clean(body.goal, 80),
    details: clean(body.details, 5000),
  };
  const errors = {};
  if (!v.name) errors.name = 'Please enter your name.';
  if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(v.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  const digits = v.whatsapp.replace(/[\s()-]/g, '');
  if (!digits) errors.whatsapp = 'Please enter your WhatsApp number.';
  else if (!/^\+?\d{8,15}$/.test(digits)) {
    errors.whatsapp = 'Enter a valid number, with country code (e.g. +91 98765 43210).';
  }
  if (v.website && !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v.website)) {
    errors.website = 'Enter a valid website, e.g. yourbrand.com.';
  }
  if (!GOALS.includes(v.goal)) errors.goal = 'Please choose what you need help with.';
  return { values: v, errors };
}

/** A client-chosen id makes resubmits of the same enquiry idempotent. */
export function enquiryId(raw) {
  const id = String(raw ?? '');
  return /^[A-Za-z0-9-]{16,64}$/.test(id) ? id : randomUUID();
}

/* ------------------------------------------------------------------ storage */

function storeConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

export const hasStore = () => Boolean(storeConfig());

/** One Upstash Redis REST command, e.g. redis(['SET', 'k', 'v']). */
async function redis(command) {
  const cfg = storeConfig();
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(4000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) throw new Error(`store ${command[0]} failed: ${data.error || res.status}`);
  return data.result;
}

const recordKey = (id) => `enquiry:${id}`;
const PENDING = 'enquiries:pending';
const FAILED = 'enquiries:failed';

/** Saves a new enquiry. Returns false if this id was already received. */
export async function saveEnquiry(record) {
  const created = await redis(['SET', recordKey(record.id), JSON.stringify(record), 'NX', 'EX', RECORD_TTL_S]);
  if (created !== 'OK') return false;
  await redis(['ZADD', PENDING, record.receivedAt, record.id]);
  return true;
}

async function loadEnquiry(id) {
  const raw = await redis(['GET', recordKey(id)]);
  return raw ? JSON.parse(raw) : null;
}

async function updateEnquiry(record) {
  await redis(['SET', recordKey(record.id), JSON.stringify(record), 'XX', 'KEEPTTL']);
}

/** True when this IP is over the hourly limit. Never blocks if storage hiccups. */
export async function overRateLimit(ip) {
  if (!hasStore() || !ip) return false;
  try {
    const key = `rl:${ip}:${Math.floor(Date.now() / 3_600_000)}`;
    const n = await redis(['INCR', key]);
    if (n === 1) await redis(['EXPIRE', key, 3600]);
    return n > RATE_LIMIT;
  } catch (err) {
    log('warn', 'rate_limit_unavailable', { error: err.message });
    return false;
  }
}

/* -------------------------------------------------------------------- email */

export const mailConfigured = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

let transporter = null;
function getTransport() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 465);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 15000,
    });
  }
  return transporter;
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function buildMessage(record) {
  const v = record.values;
  const rows = [
    ['Name', v.name],
    ['Email', v.email],
    ['WhatsApp', v.whatsapp],
    ['Website', v.website || 'Not provided'],
    ['Main goal', v.goal],
    ['Project details', v.details || 'Not provided'],
    ['Received', new Date(record.receivedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST'],
    ['Reference', record.id],
  ];
  const text = rows.map(([k, val]) => `${k}: ${val}`).join('\n');
  const html = `<table cellpadding="8" style="border-collapse:collapse;font:14px/1.5 Arial,sans-serif">${rows
    .map(
      ([k, val]) =>
        `<tr><th align="left" valign="top" style="border:1px solid #ddd;background:#f6f6f0">${esc(k)}</th><td style="border:1px solid #ddd;white-space:pre-wrap">${esc(val)}</td></tr>`
    )
    .join('')}</table>`;
  return {
    from: process.env.MAIL_FROM || `"Vytalis Media website" <${process.env.SMTP_USER}>`,
    to: process.env.CONTACT_TO || OFFICE_EMAIL,
    replyTo: { name: v.name, address: v.email },
    subject: `${SUBJECT}: ${v.name}`,
    text,
    html,
    headers: { 'X-Enquiry-Id': record.id },
  };
}

/** Sends one enquiry email. Throws on failure. */
export async function sendEnquiryEmail(record, timeoutMs = 20000) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`SMTP timed out after ${timeoutMs} ms`)), timeoutMs);
  });
  try {
    const info = await Promise.race([getTransport().sendMail(buildMessage(record)), timeout]);
    return info.messageId;
  } finally {
    clearTimeout(timer);
  }
}

export const SYNC_SEND_BUDGET_MS = SEND_BUDGET_MS;

/* ----------------------------------------------------------------- delivery */

/** Emails a saved enquiry and records the outcome. Safe to call repeatedly. */
export async function deliverEnquiry(id) {
  let record;
  try {
    record = await loadEnquiry(id);
  } catch (err) {
    log('error', 'enquiry_load_failed', { id, error: err.message });
    return 'error';
  }
  if (!record) {
    await redis(['ZREM', PENDING, id]).catch(() => {});
    return 'missing';
  }
  if (record.status === 'sent') {
    await redis(['ZREM', PENDING, id]).catch(() => {});
    return 'sent';
  }

  record.attempts = (record.attempts || 0) + 1;
  record.lastAttemptAt = Date.now();
  let messageId;
  try {
    messageId = await sendEnquiryEmail(record);
  } catch (err) {
    record.lastError = err.message;
    const giveUp = record.attempts >= MAX_ATTEMPTS;
    record.status = giveUp ? 'failed' : 'pending';
    await updateEnquiry(record).catch(() => {});
    if (giveUp) {
      await redis(['ZREM', PENDING, id]).catch(() => {});
      await redis(['ZADD', FAILED, record.receivedAt, id]).catch(() => {});
    }
    log('error', giveUp ? 'enquiry_email_gave_up' : 'enquiry_email_failed', {
      id,
      attempts: record.attempts,
      error: err.message,
    });
    return giveUp ? 'failed' : 'pending';
  }

  record.status = 'sent';
  record.sentAt = Date.now();
  record.messageId = messageId;
  delete record.lastError;
  log('info', 'enquiry_emailed', { id, attempts: record.attempts, ms: record.sentAt - record.receivedAt });
  try {
    await redis(['ZREM', PENDING, id]); // first, so a later retry can't send it twice
    await updateEnquiry(record);
  } catch (err) {
    log('warn', 'enquiry_sent_but_not_marked', { id, error: err.message });
  }
  return 'sent';
}

/** Retries enquiries still waiting for their email (oldest first). */
export async function retryPending({ limit = 10, olderThanMs = 60_000 } = {}) {
  if (!hasStore() || !mailConfigured()) return { checked: 0, results: {} };
  const ids = await redis(['ZRANGE', PENDING, '-inf', Date.now() - olderThanMs, 'BYSCORE', 'LIMIT', 0, limit]);
  const results = {};
  for (const id of ids || []) {
    const outcome = await deliverEnquiry(id);
    results[outcome] = (results[outcome] || 0) + 1;
  }
  return { checked: (ids || []).length, results };
}
