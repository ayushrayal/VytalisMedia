export const BOOKING_GOALS = [
  {
    key: 'sales',
    label: 'More online sales',
    recommendations: [
      'Meta Ads Campaign Strategy',
      'Performance Creative Strategy',
      'CRO for product pages',
    ],
  },
  {
    key: 'leads',
    label: 'More qualified leads',
    recommendations: [
      'Lead Generation campaigns',
      'Landing page build',
      'Business Consulting',
    ],
  },
  {
    key: 'creative',
    label: 'Better ads & creatives',
    recommendations: [
      'Creative Strategy',
      'Creator matching',
      'In-house UGC shoots',
      'Video editing to Meta standards',
    ],
  },
  {
    key: 'site',
    label: 'A website that converts',
    recommendations: [
      'Web Design',
      'Web Development',
      'Ongoing CRO',
    ],
  },
];

export const BOOKING_TIME_SLOTS = [
  '11:00 AM',
  '1:30 PM',
  '3:30 PM',
  '5:00 PM',
];

/**
 * Integration-ready scheduler configuration.
 * Set `provider` to 'calendly' or 'calcom' and populate `schedulingUrl`
 * to connect live booking in production.
 */
export const BOOKING_PROVIDER_CONFIG = {
  provider: 'pending',
  schedulingUrl: '',
  timezone: 'IST (Asia/Kolkata)',
};
