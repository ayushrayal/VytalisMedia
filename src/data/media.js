// Optimized encode of showcase-video.mp4 (original kept in assets/media):
// H.264 High, no audio track (always muted), index at the front for fast start.
import showcaseVideo from '../assets/media/optimized/showcase-video.mp4';
import showcaseVideoSmall from '../assets/media/optimized/showcase-video-sm.mp4';
import showcasePosterSmall from '../assets/media/optimized/showcase-video-sm.webp';
import showcasePoster from '../assets/media/posters/showcase-video.webp';
import showcasePosterMid from '../assets/media/posters/showcase-video-mid.webp';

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

export const SHOWCASE_VIDEO = showcaseVideo;
/** 360×640 version for phone-sized gallery tiles. */
export const SHOWCASE_VIDEO_SMALL = showcaseVideoSmall;
export const SHOWCASE_POSTER_SMALL = showcasePosterSmall;

/**
 * The four positions, in order. `parallax` keeps the section's existing scroll
 * parallax; `offset` starts the second gallery half-way through the bank so the
 * two galleries never show the same creative; `phase` staggers their timing;
 * `startAt` starts the second video half-way through the same clip, and `poster`
 * is the frame each video shows before it plays.
 */
export const MEDIA_SLOTS = [
  { id: 'video-1', type: 'video', label: 'Client video', parallax: 30, poster: showcasePoster },
  { id: 'creatives-1', type: 'creatives', label: 'Ad creatives', parallax: -20, offset: 0, phase: 0 },
  {
    id: 'video-2',
    type: 'video',
    label: 'Client video',
    parallax: 40,
    startAt: 0.5,
    poster: showcasePosterMid,
  },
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
