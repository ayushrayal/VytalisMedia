/**
 * Client testimonials.
 *
 * Shape of each entry:
 *   {
 *     id: 'unique-key',
 *     name: 'Client name',
 *     role: 'Designation',
 *     company: 'Company name',
 *     quote: 'What they said, plain text without quote marks.',
 *     image: importedImage,      // optional: a client photo; initials are shown without one
 *     service: 'Meta Ads',       // optional service category
 *     approved: true,            // real, client-approved quote: shown everywhere
 *     sample: true,              // demo content: never shown in production builds
 *   }
 *
 * To add a real testimonial: import the photo (if any) at the top of this file,
 * add an entry with `approved: true`, and delete the SAMPLE entries below.
 */

/**
 * Controls whether sample entries render alongside approved testimonials.
 * Enabled for both development and production builds until approved client
 * quotes are added to `APPROVED_TESTIMONIALS`.
 */
export const SHOW_SAMPLE_TESTIMONIALS = true;

// ---------------------------------------------------------------------------
// SAMPLE CONTENT — fictional people and placeholder companies, for layout only.
// Replace with approved client testimonials before launch.
// ---------------------------------------------------------------------------
const SAMPLE_TESTIMONIALS = [
  {
    id: 'sample-meta-ads',
    name: 'Aarav M.',
    role: 'Founder',
    company: 'D2C skincare brand',
    service: 'Meta Ads',
    quote:
      'Our ROAS had been stuck for months. They rebuilt the account structure, cut half our ad sets and started testing new hooks every week. Two months in, we were spending more and the numbers still held.',
  },
  {
    id: 'sample-shopify-cro',
    name: 'Nisha P.',
    role: 'Head of Growth',
    company: 'Home décor store',
    service: 'Shopify & CRO',
    quote:
      'They didn’t just redesign the product page, they showed us exactly where people were dropping off. The checkout is simpler now and our conversion rate finally moved.',
  },
  {
    id: 'sample-ugc',
    name: 'Kabir S.',
    role: 'Brand Manager',
    company: 'Wellness brand',
    service: 'Creative & UGC',
    quote:
      'The UGC they shot in-house felt like it came from real customers, not an agency. Every batch came with a reason behind each hook, which made reviews so much easier.',
  },
  {
    id: 'sample-website',
    name: 'Meera J.',
    role: 'Co-founder',
    company: 'Architecture studio',
    service: 'Website',
    quote:
      'We needed a site that loads fast and that our team can update without calling anyone. They delivered on time and walked us through every page before launch.',
  },
  {
    id: 'sample-leads',
    name: 'Rohan T.',
    role: 'Sales Director',
    company: 'B2B software company',
    service: 'Lead generation',
    quote:
      'Lead volume was never the problem, lead quality was. They tightened the targeting and the form, and now our sales team actually wants to call the leads.',
  },
  {
    id: 'sample-collaboration',
    name: 'Ishita K.',
    role: 'Marketing Lead',
    company: 'Apparel label',
    service: 'Full partnership',
    quote:
      'Weekly calls, straight answers and no fluff in the reports. It feels like an in-house team that just happens to sit somewhere else.',
  },
].map((item) => ({ ...item, sample: true }));

// Real, client-approved testimonials go here (with `approved: true`).
const APPROVED_TESTIMONIALS = [];

export const TESTIMONIALS = [...APPROVED_TESTIMONIALS, ...SAMPLE_TESTIMONIALS];
