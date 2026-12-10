/**
 * Client testimonials (client-approved copy, in display order).
 *
 * Shape of each entry:
 *   {
 *     id: 'unique-key',
 *     name: 'Client name',
 *     role: 'Owner',
 *     company: 'Business description',  // never the client's brand name
 *     quote: 'Their words, exactly as approved, without the outer quote marks.',
 *   }
 *
 * Do not edit the wording, add reviews, ratings or photos, or name the
 * clients' brands. The same person can appear twice for separate businesses
 * (see Siddhant Aurora).
 */
export const TESTIMONIALS = [
  {
    id: "abhishek-jain-d2c-orthopedic-brand",
    name: "Abhishek Jain",
    role: "Owner",
    company: "D2C Orthopedic Brand",
    quote:
      "We wanted a team that could understand both our marketing and creative requirements, and Vytalis has been doing exactly that. From running ad campaigns to managing product shoots, they've helped bring both aspects together. What I particularly like is that the team understands the brand's requirements and puts thought into how we present our products to customers. It's been a great experience working with them, and I'd definitely recommend Vytalis to brands looking for both marketing and creative support.",
  },
  {
    id: "jagjot-singh-d2c-massager-brand",
    name: "Jagjot Singh",
    role: "Owner",
    company: "D2C Massager Brand",
    quote:
      "We've been working with Vytalis for the past 5 years, and it's been a great partnership. What I really like about their approach is how they combine Meta Ads management with creative strategy. They understand what kind of creatives work for our brand and consistently bring fresh ideas to the table. From developing creative concepts to managing campaigns and improving ad performance, the team has been involved throughout. Their understanding of both creatives and performance marketing has made a real difference. It's been great growing together over the years, and I look forward to continuing this partnership.",
  },
  {
    id: "dhawal-chopda-d2c-massager-brand",
    name: "Dhawal Chopda",
    role: "Owner",
    company: "D2C Massager Brand",
    quote:
      "For a D2C brand, you need more than just someone who can run ads. You need a team that understands the product, the customer and what kind of creatives actually make sense for your audience. That's something we've found with Vytalis. From working on advertising campaigns to planning and producing creatives, they've been involved in different aspects of our marketing. I like that there's a performance-focused approach behind the creative decisions as well. It's been a valuable working relationship, and I'd recommend them to growing D2C brands.",
  },
  {
    id: "devika-bajaj-d2c-moringa-brand",
    name: "Devika Bajaj",
    role: "Owner",
    company: "D2C Moringa Brand",
    quote:
      "Honestly, I didn't want complicated marketing strategies. I wanted a team that could understand my product, identify the right audience and help us reach more potential customers. Vytalis helped us with our advertising campaigns and made the entire process easier to understand. What I appreciate is their focused approach and the effort they put into understanding the product before working on campaigns. It's been a positive experience, and I'd recommend Vytalis to businesses looking for advertising support.",
  },
  {
    id: "siddhant-aurora-international-dating-app",
    name: "Siddhant Aurora",
    role: "Owner",
    company: "International Dating App",
    quote:
      "The dating industry is honestly one of the hardest spaces to make money in. With so much competition and high advertising costs, staying profitable is a real challenge. But Vytalis Media has somehow made it possible for us, which has genuinely been surprising. Their way of understanding the audience, testing different ideas and making smart marketing decisions has made a big difference. It's been great working with a team that knows how to turn a difficult market into an opportunity.",
  },
  {
    id: "siddhant-aurora-personal-styling-digital-product",
    name: "Siddhant Aurora",
    role: "Owner",
    company: "Personal Styling Digital Product",
    quote:
      "The idea behind our product was clear, but presenting it in a way that users could easily understand was something we needed help with. Vytalis worked on improving our landing page and making the overall digital experience more user-friendly. They paid attention to how the product was presented, how information was structured and how users would interact with the page. The final direction was much closer to what we had imagined. I'd recommend their team to businesses looking to improve their website experience and conversions.",
  },
  {
    id: "aniket-semwal-coworking-space",
    name: "Aniket Semwal",
    role: "Owner",
    company: "Coworking Space",
    quote:
      "We were managing almost everything manually and needed a system that could make our day-to-day operations easier. We didn't want a ready-made CRM with features we wouldn't even use. We needed something built specifically around our business and the way we work. Vytalis understood our requirements and developed a dedicated CRM that fits our workflow. It's made managing our operations much easier and more organised. What I liked most was that they focused on understanding our actual problems before building the solution. I'd definitely recommend them to businesses looking for technology solutions tailored to their needs.",
  },
  {
    id: "smriti-kochhar-d2c-supplement-brand",
    name: "Smriti Kochhar",
    role: "Owner",
    company: "D2C Supplement Brand",
    quote:
      "We were looking for support with our advertising campaigns, and Vytalis helped us manage our advertising efforts. The team took the time to understand our products and the audience we wanted to reach before working on the campaigns. What I appreciate is their straightforward approach and the way they handle the overall advertising process. Communication has been smooth, and it's been nice having a team that understands our requirements. I'd recommend Vytalis to businesses looking for advertising support.",
  },
  {
    id: "anjali-subramanium-educational-rehabilitation-society",
    name: "Anjali Subramanium",
    role: "Founder",
    company: "Educational & Rehabilitation Society",
    quote:
      "We had a vision for our website, but bringing that vision to life was the most important part. We wanted something that looked professional, communicated our work clearly and was easy for visitors to navigate. Vytalis understood what we wanted and worked on translating our ideas into the actual website design and development. The team paid attention to our requirements throughout the process, and the final website turned out beautifully. We genuinely loved the result! I'd happily recommend Vytalis to organizations looking for a team that can understand their vision and build it into a digital experience.",
  },
];

/**
 * Client results (client-supplied). Not shown at the moment — the section
 * displays TESTIMONIALS above — kept so the results cards can be restored.
 */
export const CLIENT_RESULTS = [
  {
    id: 'abhishek-jain',
    name: 'Abhishek Jain',
    business: 'D2C Orthopaedic Brand',
    achievement: 'Scaled to ₹50L per month.',
    highlight: '₹50L per month',
  },
  {
    id: 'jagjot-singh',
    name: 'Jagjot Singh',
    business: 'D2C Massager Brand',
    achievement: 'Scaled to ₹50L per month.',
    highlight: '₹50L per month',
  },
  {
    id: 'dhawal-chopra',
    name: 'Dhawal Chopra',
    business: 'D2C Massager Brand',
    achievement: 'Scaled to ₹1 Cr in less than 7 months.',
    highlight: '₹1 Cr in less than 7 months',
  },
  {
    id: 'devika-bajaj',
    name: 'Devika Bajaj',
    business: 'D2C Moringa Brand',
    achievement: 'Helped achieve profitability in the supplement space.',
    highlight: 'profitability',
  },
  {
    id: 'siddhant-aurora-dating',
    name: 'Siddhant Aurora',
    business: 'International Dating App',
    achievement: 'Got profitable in the toughest international dating industry in less than 6 months.',
    highlight: 'less than 6 months',
  },
  {
    id: 'siddhant-aurora-stylist',
    name: 'Siddhant Aurora',
    business: 'Personal Stylist — Digital Product',
    achievement: 'Launched a new venture with proven product-market fit in less than 30 days.',
    highlight: 'less than 30 days',
  },
  {
    id: 'aniket-semwal',
    name: 'Aniket Semwal',
    business: 'Coworking Owner',
    achievement: 'Helped achieve operational scalability through an on-demand customizable CRM.',
    highlight: 'operational scalability',
  },
  {
    id: 'smirit-kochhar',
    name: 'Smirit Kochhar',
    business: 'D2C Supplement Brand + Health Consultant',
    achievement: 'Scaled to ₹18L/month profitably from Google.',
    highlight: '₹18L/month',
  },
];
