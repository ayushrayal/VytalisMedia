import jsbWellnessVideo from '../assets/media/hero/hero-jsb-wellness.mp4';
import tpcVideo from '../assets/media/hero/hero-tpc.mp4';
import zionVideo from '../assets/media/hero/hero-zion.mp4';
import { CREATIVES, SHOWCASE_VIDEO } from './media';

/**
 * Hero 3D carousel: real client work only, shown without labels or overlays.
 *
 * Videos are the supplied recordings, full length, re-encoded for the web
 * (720×540, no audio). They are 4:3 and are shown whole inside the square
 * frame (never cropped or stretched). Creative cards cycle through the
 * creative bank: the newest supplied creatives first, then the rest.
 */
const glob = (modules) =>
  Object.keys(modules)
    .sort()
    .map((path) => ({ path, src: modules[path] }));

const oodleModules = import.meta.glob('../assets/media/creatives-hero/creative-oodle-*.webp', {
  eager: true,
  import: 'default',
});
const heroModules = import.meta.glob('../assets/media/creatives-hero/creative-hero-*.webp', {
  eager: true,
  import: 'default',
});

const OODLE_ALT = {
  '01': 'Oodle app ad — Meet Beyond Your Borders',
  '02': 'Oodle app ad — Meet Someone New. Be Yourself with Someone.',
  '03': 'Oodle app ad — Connection Level: Unlocked',
};

const HERO_ALT = {
  '01': 'The Pain Company ad — The ultimate combo offer, two calf massagers',
  '02': 'The Pain Company calf massager ad — From tired, aching calves to soothing comfort',
  '03': 'Thread & Button Fashion Festival ad — Grab or gone deal, model in pink',
  '04': 'Thread & Button Fashion Festival ad — Model in a pink saree',
};

const withAlt = (items, altMap) =>
  items.map(({ path, src }) => {
    const num = path.match(/-(\d+)\.webp$/)?.[1] ?? '';
    return { src, alt: altMap[num] || 'Client ad creative' };
  });

const OODLE_CREATIVES = withAlt(glob(oodleModules), OODLE_ALT);
const HERO_CREATIVES = withAlt(glob(heroModules), HERO_ALT);

/** Interleaves the lists so each brand keeps reappearing: newest first. */
export const HERO_CREATIVE_BANK = (() => {
  const lists = [OODLE_CREATIVES, HERO_CREATIVES, CREATIVES];
  const bank = [];
  const max = Math.max(...lists.map((list) => list.length));
  for (let i = 0; i < max; i += 1) {
    lists.forEach((list) => {
      if (list[i]) bank.push(list[i]);
    });
  }
  return bank;
})();

/** Creatives change roughly every 1.8 s; each card is staggered by `phase`. */
export const HERO_CREATIVE_INTERVAL_MS = 1800;

/**
 * Carousel order: videos and creatives alternate. `alt` is for screen readers
 * only; nothing is drawn over the media.
 */
export const HERO_MEDIA = [
  { id: 'video-jsb', type: 'video', src: jsbWellnessVideo, alt: 'JSB Wellness website recording' },
  { id: 'creatives-a', type: 'creatives', offset: 0, phase: 0 },
  { id: 'video-tpc', type: 'video', src: tpcVideo, alt: 'The Pain Company website recording' },
  { id: 'creatives-b', type: 'creatives', offset: 0.25, phase: 450 },
  { id: 'video-ugc', type: 'video', src: SHOWCASE_VIDEO, alt: 'UGC video for The Pain Company' },
  { id: 'creatives-c', type: 'creatives', offset: 0.5, phase: 900 },
  { id: 'video-zion', type: 'video', src: zionVideo, alt: 'ZION website recording' },
  { id: 'creatives-d', type: 'creatives', offset: 0.75, phase: 1350 },
];
