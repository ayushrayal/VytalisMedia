/**
 * Contact & booking configuration — the single place to change contact
 * details and integration settings. Every component that shows an email,
 * social link, form endpoint or scheduler reads from here.
 */

/** Official company email: shown on the site and where form enquiries go. */
export const CONTACT_EMAIL = 'office@vytalismedia.com';

export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/vytalismedia/',
  linkedin: 'https://www.linkedin.com/company/vytalismedia/',
};

/**
 * Contact form → our own endpoint, api/contact.js (a Vercel function). It
 * checks the details, saves the enquiry and replies at once, then emails it
 * to CONTACT_EMAIL through the office's Google Workspace mailbox, retrying if
 * sending fails. Mail credentials live only in Vercel environment variables
 * (see api/_lib/enquiries.js), never in the site's code.
 *
 * The server normally answers in about a second. `timeoutMs` is only a safety
 * net so the form can never sit on "Sending…" indefinitely; `slowNoticeMs` is
 * when it tells the visitor it is still working.
 */
export const FORM_CONFIG = {
  endpoint: '/api/contact',
  timeoutMs: 20000,
  slowNoticeMs: 5000,
};

/**
 * Strategy call scheduling via Calendly.
 *
 * Paste the event link (e.g. https://calendly.com/your-name/strategy-call)
 * into `url`. Until it is set, the site shows the contact form only and never
 * displays times on its own.
 *
 * Set up the Calendly event type with:
 *   - Availability: 11:00 AM, 1:30 PM, 3:30 PM and 5:00 PM, Asia/Kolkata.
 *     Calendly then shows only future, genuinely free slots, blocks double
 *     bookings (connect your Google calendar) and emails confirmations to
 *     both you and the visitor.
 *   - Invitee questions, in this order, so the form's answers are prefilled:
 *       1. WhatsApp number   2. Website URL   3. Main goal   4. Project details
 */
export const CALENDLY_CONFIG = {
  url: '',
  timezone: 'Asia/Kolkata',
  timezoneLabel: 'IST',
  // Documents the intended availability; the live times always come from Calendly.
  plannedSlots: ['11:00 AM', '1:30 PM', '3:30 PM', '5:00 PM'],
  colors: { primary: '050504', text: '050504', background: 'FFFFFF' },
};

/** Options for "Main goal / service required". */
export const CONTACT_GOALS = [
  'More online sales',
  'More qualified leads',
  'Better ads & creatives',
  'UGC & video production',
  'A website that converts',
  'Shopify development & CRO',
  'Something else',
];
