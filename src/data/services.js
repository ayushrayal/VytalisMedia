// Card order and colour variant (s1–s6) are fixed per slot so the stacked
// layout keeps its look; only the content changes.
export const SERVICES = [
  {
    id: 'meta-ads-strategy',
    code: 'FIX 01',
    num: '01',
    title: 'Meta Ads Strategy',
    description:
      'Campaigns built to test smarter, optimise faster and scale profitably.',
    metricPill: '→ ROAS · CAC',
    variantClass: 's1',
  },
  {
    id: 'landing-pages-cro',
    code: 'FIX 02',
    num: '02',
    title: 'Landing Pages & CRO',
    description:
      'We optimize every page element to turn paid traffic into revenue.',
    metricPill: '→ CVR · AOV',
    variantClass: 's2',
  },
  {
    id: 'creative-intelligence',
    code: 'FIX 03',
    num: '03',
    title: 'Creative Intelligence',
    description:
      'A creative system that finds winners before the last one fatigues.',
    metricPill: '→ Hook rate · CTR',
    variantClass: 's3',
  },
  {
    id: 'meta-optimised-editing',
    code: 'FIX 04',
    num: '04',
    title: 'Meta-Optimised Editing',
    description:
      'Scroll-stopping static and video creatives built to capture attention and drive conversions.',
    metricPill: '→ Thumb-stop · Watch time',
    variantClass: 's4',
  },
  {
    id: 'strategy-analysis',
    code: 'FIX 05',
    num: '05',
    title: 'Strategy & Analysis',
    description:
      'Strategic insights and performance analysis that turn data into smarter growth decisions.',
    metricPill: '→ Data · Decisions',
    variantClass: 's5',
  },
  {
    id: 'in-house-shoots',
    code: 'FIX 06',
    num: '06',
    title: 'In-House Shoots',
    description:
      'End-to-end UGC production, from scripting to shooting and editing, built to capture attention and drive conversions.',
    metricPill: '→ Speed · Control',
    variantClass: 's6',
  },
];

/**
 * Capability tickets in the Services marquee. `label` is an optional supporting
 * line under the title; leave it out unless there is real copy for it.
 */
export const SERVICE_TICKETS = [
  { title: 'Growth Consulting' },
  { title: 'Landing Pages' },
  { title: 'Graphic Design' },
  { title: 'Video Editing' },
  { title: 'UGC Production' },
  { title: 'Performance Marketing' },
  { title: 'SaaS Development' },
  { title: 'Creative Strategy' },
  { title: 'CRO' },
  { title: 'Web Development' },
];
