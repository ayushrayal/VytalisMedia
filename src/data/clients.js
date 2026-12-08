import jsbWellnessLogo from '../assets/images/clients/jsb-wellness.png';
import oodleLogo from '../assets/images/clients/oodle.png';
import thePainCompanyLogo from '../assets/images/clients/the-pain-company.png';
import threadAndButtonLogo from '../assets/images/clients/thread-and-button.png';

/**
 * Selected clients, in display order. Copy is client-supplied: do not add
 * metrics or claims that are not listed here.
 *
 * sector: short category line shown on the row.
 * logo: { src, width, height } — intrinsic pixel size of the supplied artwork.
 * stats / closing: optional, only where the client provided them.
 */
export const CLIENTS = [
  {
    id: 'jsb-wellness',
    num: '01',
    name: 'JSB Wellness',
    sector: 'Home Healthcare · Therapeutic Devices',
    logo: { src: jsbWellnessLogo, width: 300, height: 117 },
    description: [
      'At JSB Healthcare, we are dedicated to improving the health, wellness, and overall quality of life for our customers. With more than 38 years of experience in the healthcare and wellness industry, we have built a strong foundation of trust and reliability. Our goal is to provide you with innovative, high-quality products that elevate your fitness, recovery, and general well-being. Here’s why choosing us means making the right choice for your health.',
    ],
    stats: [
      { value: '1 Cr+', label: 'Households Served' },
      { value: '38+', label: 'Years of Trust' },
      { value: '1 Lakh+', label: 'Positive Reviews' },
    ],
  },
  {
    id: 'the-pain-company',
    num: '02',
    name: 'The Pain Company',
    sector: 'D2C Healthcare · Pain & Recovery',
    logo: { src: thePainCompanyLogo, width: 32, height: 32 },
    description: [
      'At The Pain Company, we believe everyday pain shouldn’t limit the way you live. We create thoughtfully designed, effective pain-relief products that help people move better, feel better, and live more comfortably. Our mission is to make everyday wellness accessible through innovation, quality, and care.',
    ],
    closing: 'Because we believe everyone deserves to live with less pain and more possibilities.',
  },
  {
    id: 'oodle',
    num: '03',
    name: 'Oodle',
    sector: 'Dating Platform',
    logo: { src: oodleLogo, width: 240, height: 240 },
    description: [
      'Oodle is a dating platform built to make online connections more meaningful. It brings people together beyond casual swipes, helping them discover genuine connections, build trust, and find relationships that align with their values.',
      'With a focus on authentic interactions, meaningful conversations, and a safe dating experience, Oodle aims to make finding the right connection simpler and more personal.',
    ],
  },
  {
    id: 'thread-and-button',
    num: '04',
    name: 'Thread & Button',
    sector: 'Contemporary Apparel · D2C',
    logo: { src: threadAndButtonLogo, width: 450, height: 154 },
    description: [
      'Thread & Button is a contemporary ethnic fashion brand that celebrates Indian craftsmanship, timeless traditions, and modern style. We bring together thoughtfully designed ethnic and fusion wear that helps women express their individuality through colours, prints, fabrics, and elegant silhouettes.',
    ],
  },
];
