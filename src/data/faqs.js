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
 * FAQ conversation content (final approved copy, in display order).
 *
 * Each entry is one question and its reply:
 *   id       unique, URL-safe key (used for ARIA ids)
 *   question shown as the visitor's message
 *   answer   Vytalis Media's reply: a string, or an array of strings for
 *            several short paragraphs inside the same bubble
 *
 * The first one opens by default.
 */
export const FAQS = [
  {
    id: 'cost',
    question: 'How much does it cost to work with Vytalis Media?',
    answer:
      'Pricing depends on the scope and whether you need ongoing support or a one-time project. Your proposal outlines our fees, the deliverables included, and any separate costs for ad spend, production, or tools.',
  },
  {
    id: 'one-service',
    question: 'Can we hire you for just one service?',
    answer:
      'Yes. You can hire us for Meta ads management, creative strategy and production, a shoot, or website and product page improvements. We can also manage ads, creative, and conversion optimisation together.',
  },
  {
    id: 'results',
    question: 'How soon can we expect to see results?',
    answer:
      "The timeline depends on your starting point, budget, and how much data your campaigns generate. Before kickoff, we agree on what to test first, what we'll measure, and when we'll review progress. We don't guarantee a specific ROAS or sales figure.",
  },
  {
    id: 'similar-business',
    question: 'Have you worked with a business like ours?',
    answer:
      "We've worked with e-commerce brands, coaches, consultants and tech apps. On a strategy call, we can walk you through relevant examples, explain what we changed, and discuss what could apply to your business.",
  },
  {
    id: 'team-progress',
    question: 'Who will work on our account, and how will we track progress?',
    answer:
      "Your team depends on the scope and may include a media buyer, creative strategist, designer, or developer. Before kickoff, we confirm your point of contact, how often you'll receive updates, and which metrics we'll use to measure progress.",
  },
  {
    id: 'existing-team',
    question: 'Can you work with our existing team and website?',
    answer:
      'Yes. We can work with your in-house team or existing partners and improve the product pages, landing pages, and purchase flows you already have.',
  },
];
