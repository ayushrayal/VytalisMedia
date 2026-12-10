// UGC videos (VM/UGC Video/video_1–4.mp4, originals untouched): 9:16 H.264,
// 540×960 for desktop and 360×640 for phones/tablets, no audio track (they
// always play muted), each with its first frame as a poster.
import ugc1 from '../assets/media/ugc/ugc-1.mp4';
import ugc1Small from '../assets/media/ugc/ugc-1-360.mp4';
import ugc1Poster from '../assets/media/ugc/ugc-1-poster.webp';
import ugc2 from '../assets/media/ugc/ugc-2.mp4';
import ugc2Small from '../assets/media/ugc/ugc-2-360.mp4';
import ugc2Poster from '../assets/media/ugc/ugc-2-poster.webp';
import ugc3 from '../assets/media/ugc/ugc-3.mp4';
import ugc3Small from '../assets/media/ugc/ugc-3-360.mp4';
import ugc3Poster from '../assets/media/ugc/ugc-3-poster.webp';
import ugc4 from '../assets/media/ugc/ugc-4.mp4';
import ugc4Small from '../assets/media/ugc/ugc-4-360.mp4';
import ugc4Poster from '../assets/media/ugc/ugc-4-poster.webp';

/**
 * Media showcase (Approach section): Video → Creatives → Video → Creatives.
 *
 * Creatives are discovered from assets/media/creatives (web-optimised copies of the
 * supplied 1080×1080 ad creatives), so only files that actually exist are used.
 * Alt text is keyed by file number.
 */
const CREATIVE_ALT = {
  '01': 'The Pain Company calf massager ad — For everyday stress relief',
  '02': 'The Pain Company calf massager ad — Selling fast, with feature callouts',
  '03': 'The Pain Company calf massager ad — The price just got better',
  '04': 'The Pain Company calf massager ad — Woman relaxing on a bed using the massager',
  '05': 'JSB Wellness vibration machine ad — Expert recommended, with a customer review',
  '06': 'JSB HF14 ad — How it helps you stay active at home',
  '07': 'JSB HF14 Crazy Fit massager ad — Expert recommended, with a customer review',
  '08': 'The Pain Company Diwali ad — Relax more, spend less',
  '09': 'The Pain Company Diwali ad — Give the gift of relaxation, mother and daughter',
  '10': 'The Pain Company Diwali ad — Gift comfort at special prices',
  '11': 'The Pain Company Diwali ad — Calf massager with box at a festive price',
  '12': 'The Pain Company Diwali ad — Father and son, everyday comfort',
  '13': 'JSB Wellness foot massager ad — Made for leg pain and fatigue, with a review',
  '14': 'The Pain Company massage gun ad — Own it for just ₹9 a day',
  '15': 'The Pain Company massage gun ad — Selling fast, with feature callouts',
  '16': 'The Pain Company massage gun ad — Flat ₹1000 off',
  '17': 'The Pain Company smart massage gun ad — The price just got better',
};

const creativeModules = import.meta.glob('../assets/media/creatives/*.webp', {
  eager: true,
  import: 'default',
});

export const CREATIVES = Object.keys(creativeModules)
  .sort()
  .map((path) => {
    const num = path.match(/creative-(\d+)\.webp$/)?.[1] ?? '';
    return { src: creativeModules[path], alt: CREATIVE_ALT[num] || 'Client ad creative' };
  });


/** The four UGC videos, in order (Video 1–4). */
export const UGC_VIDEOS = [
  { src: ugc1, srcSmall: ugc1Small, poster: ugc1Poster },
  { src: ugc2, srcSmall: ugc2Small, poster: ugc2Poster },
  { src: ugc3, srcSmall: ugc3Small, poster: ugc3Poster },
  { src: ugc4, srcSmall: ugc4Small, poster: ugc4Poster },
];

/**
 * The four positions, in order. `parallax` keeps the section's existing scroll
 * parallax; `offset` starts the second gallery half-way through the bank so the
 * two galleries never show the same creative; `phase` staggers their timing.
 * Video positions rotate through UGC_VIDEOS every 5 s in their `sequence`
 * (indexes into UGC_VIDEOS): left forward 1→4, right reverse 4→1, switching
 * together so the two frames never show the same video.
 */
export const MEDIA_SLOTS = [
  { id: 'video-1', type: 'video', label: 'Client UGC videos', parallax: 30, sequence: [0, 1, 2, 3] },
  { id: 'creatives-1', type: 'creatives', label: 'Ad creatives', parallax: -20, offset: 0, phase: 0 },
  { id: 'video-2', type: 'video', label: 'Client UGC videos', parallax: 40, sequence: [3, 2, 1, 0] },
  {
    id: 'creatives-2',
    type: 'creatives',
    label: 'Ad creatives',
    parallax: -10,
    offset: 0.5,
    phase: 1000,
  },
];

export const CREATIVE_INTERVAL_MS = 2000;
