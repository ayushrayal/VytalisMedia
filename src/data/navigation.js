import { CONTACT_EMAIL, SOCIAL_LINKS } from '../config/contact';
import { SHOW_PORTFOLIO } from '../config/features';

// Links to the Portfolio section (#work) are dropped while it is hidden.
const visible = (links) => (SHOW_PORTFOLIO ? links : links.filter((link) => link.href !== '#work'));

/**
 * Primary navigation. `id` matches the target section's DOM id so the
 * Navbar's IntersectionObserver can highlight the active link.
 */
export const NAV_LINKS = visible([
  { id: 'fix', label: 'Services', href: '#fix' },
  { id: 'roi', label: 'Results', href: '#roi' },
  { id: 'work', label: 'Portfolio', href: '#work' },
  { id: 'process', label: 'Approach', href: '#process' },
  { id: 'faq', label: 'FAQs', href: '#faq' },
]);

export const MOBILE_NAV_LINKS = [
  ...NAV_LINKS,
  { id: 'book', label: 'Book a call', href: '#book' },
];

/** Section ids observed for active-link highlighting (desktop + mobile). */
export const NAV_SECTION_IDS = [...new Set(MOBILE_NAV_LINKS.map((link) => link.id))];

export const MARQUEE_ROW_ONE = [
  'META ADS',
  'CREATIVE',
  'CRO',
  'UGC',
  'VIDEO',
  'WEB',
];

export const MARQUEE_ROW_TWO = [
  'STRATEGY',
  'LANDING PAGES',
  'EDITING',
  'SHOOTS',
];

export const FOOTER_COLUMNS = {
  services: [
    { label: 'Meta Ads', href: '#fix' },
    { label: 'Creative', href: '#fix' },
    { label: 'CRO', href: '#fix' },
    { label: 'Video & UGC', href: '#fix' },
  ],
  company: visible([
    { label: 'Case studies', href: '#work' },
    { label: 'Process', href: '#process' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: '#book' },
  ]),
  // Shown as icons in the footer's Connect column.
  connect: [
    { label: 'Instagram', icon: 'instagram', href: SOCIAL_LINKS.instagram, external: true },
    { label: 'LinkedIn', icon: 'linkedin', href: SOCIAL_LINKS.linkedin, external: true },
    { label: `Email ${CONTACT_EMAIL}`, icon: 'email', href: `mailto:${CONTACT_EMAIL}`, external: false },
  ],
};
