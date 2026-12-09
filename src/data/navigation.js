/**
 * Primary navigation. `id` matches the target section's DOM id so the
 * Navbar's IntersectionObserver can highlight the active link.
 */
export const NAV_LINKS = [
  { id: 'fix', label: 'Services', href: '#fix' },
  { id: 'roi', label: 'Results', href: '#roi' },
  { id: 'work', label: 'Portfolio', href: '#work' },
  { id: 'process', label: 'Approach', href: '#process' },
  { id: 'faq', label: 'FAQs', href: '#faq' },
];

export const MOBILE_NAV_LINKS = [
  ...NAV_LINKS,
  { id: 'book', label: 'Book a call', href: '#book' },
];

/** Section ids observed for active-link highlighting (desktop + mobile). */
export const NAV_SECTION_IDS = [...new Set(MOBILE_NAV_LINKS.map((link) => link.id))];

export const HERO_STATS = [
  { value: 50, prefix: '₹', suffix: ' Cr', decimals: 0, label: 'Ad spend managed*' },
  { value: 3.8, prefix: '', suffix: '×', decimals: 1, label: 'Average ROAS*' },
  { value: 40, prefix: '', suffix: '+', decimals: 0, label: 'Brands scaled*' },
  { value: 1000, prefix: '', suffix: '+', decimals: 0, label: 'Creatives tested*' },
];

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
  company: [
    { label: 'Case studies', href: '#work' },
    { label: 'Process', href: '#process' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: '#book' },
  ],
  connect: [
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/company/vytalismedia/',
      external: true,
    },
    {
      label: 'Instagram (Handle pending)',
      href: null,
      external: false,
    },
    {
      label: 'hello@vytalismedia.com',
      href: 'mailto:hello@vytalismedia.com',
      external: false,
    },
  ],
};
