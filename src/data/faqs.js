export const FIT_GOOD = [
  'Your product already has proven customer demand.',
  'You already spend on paid ads every month.',
  'You want one accountable team across ads, creative, and CRO.',
];

export const FIT_NOT = [
  'You expect guaranteed ROAS before testing.',
  'You optimize for vanity metrics instead of contribution margin.',
  'You want quick hacks rather than steady, measurable growth.',
];

/**
 * FAQ conversation content.
 *
 * Each entry is one question and its reply:
 *   id       unique, URL-safe key (used for ARIA ids)
 *   question shown as the visitor's message
 *   answer   Vytalis Media's reply: a string, or an array of strings for
 *            several short paragraphs inside the same bubble
 *
 * Add, remove or reorder entries freely; the first one opens by default.
 * Answers marked "Placeholder:" are waiting for final copy.
 */
export const FAQS = [
  {
    id: 'pricing',
    question: 'How is pricing structured?',
    answer:
      'Placeholder: Final retainer vs. percentage-of-spend tiers, included deliverables, and minimum monthly ad spend thresholds are tailored during the discovery audit.',
  },
  {
    id: 'timeline',
    question: 'How soon will we see results?',
    answer:
      'Placeholder: Specific onboarding milestones covering tracking verification, initial creative testing sprints, and scaling cadence are scoped after reviewing your current account history.',
  },
  {
    id: 'team',
    question: 'Who works on my account?',
    answer:
      'Placeholder: Named account lead structure, creative strategist/editor allocation, and weekly reporting cadence will be confirmed in your engagement brief.',
  },
  {
    id: 'web-saas',
    question: 'Do you build websites and SaaS too?',
    answer:
      'Yes. Alongside performance marketing, Vytalis Media offers Web Design, Web Development, Ongoing CRO, and SaaS Development. Scope and timelines are confirmed on a strategy call.',
  },
];
