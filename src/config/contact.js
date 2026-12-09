/**
 * Contact & booking configuration — the single place to change contact
 * details and integration settings. Every component that shows an email,
 * social link, form endpoint or scheduler reads from here.
 */

/** Where enquiries go. Temporary address: swap for the official one later. */
export const CONTACT_EMAIL = 'ayushrayal19@gmail.com';

export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/vytalismedia/',
  linkedin: 'https://www.linkedin.com/company/vytalismedia/',
};

/**
 * Contact form → email, via FormSubmit (https://formsubmit.co), no backend.
 *
 * First use: FormSubmit emails CONTACT_EMAIL an activation link the first
 * time the form is submitted. Click it once; submissions are delivered after
 * that. FormSubmit then also shows a random alias for the address — put it in
 * `alias` to keep the real email out of the page source.
 */
export const FORM_CONFIG = {
  alias: '',
  get endpoint() {
    return `https://formsubmit.co/ajax/${encodeURIComponent(this.alias || CONTACT_EMAIL)}`;
  },
  subject: 'New strategy call enquiry — Vytalis Media website',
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
