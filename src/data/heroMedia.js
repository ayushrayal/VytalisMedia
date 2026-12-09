import jsbWellnessVideo from '../assets/media/hero/hero-jsb-wellness.mp4';
import tpcVideo from '../assets/media/hero/hero-tpc.mp4';
import zionVideo from '../assets/media/hero/hero-zion.mp4';
import jsbWellnessPoster from '../assets/media/posters/hero-jsb-wellness.webp';
import tpcPoster from '../assets/media/posters/hero-tpc.webp';
import zionPoster from '../assets/media/posters/hero-zion.webp';
import ugcPoster from '../assets/media/posters/showcase-video.webp';
import { CREATIVES, SHOWCASE_VIDEO } from './media';

/**
 * Hero 3D carousel: real client work only, shown without labels or overlays.
 *
 * Videos are the supplied recordings, full length, re-encoded for the web
 * (720×540, no audio). Creative cards cycle through the creative bank: the
 * newest supplied creatives first, then the rest.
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
 * Carousel order: videos and creatives alternate. Nothing is drawn over the
 * media; `alt` is for screen readers only.
 *
 * Videos fill their square (object-fit: cover, never stretched). `position`
 * picks which part of the 4:3 recording stays in frame, `startAt` skips the
 * page-loading frames at the start of each recording (it is also where the loop
 * restarts), and `poster` is that same frame, shown until the video plays.
 */
export const HERO_MEDIA = [
  {
    id: 'video-jsb',
    type: 'video',
    src: jsbWellnessVideo,
    poster: jsbWellnessPoster,
    startAt: 4.4,
    position: '30% 50%',
    alt: 'JSB Wellness website recording',
  },
  { id: 'creatives-a', type: 'creatives', offset: 0, phase: 0 },
  {
    id: 'video-tpc',
    type: 'video',
    src: tpcVideo,
    poster: tpcPoster,
    startAt: 6.4,
    position: '50% 50%',
    alt: 'The Pain Company website recording',
  },
  { id: 'creatives-b', type: 'creatives', offset: 0.25, phase: 450 },
  {
    id: 'video-ugc',
    type: 'video',
    src: SHOWCASE_VIDEO,
    poster: ugcPoster,
    startAt: 0,
    position: '50% 20%',
    alt: 'UGC video for The Pain Company',
  },
  { id: 'creatives-c', type: 'creatives', offset: 0.5, phase: 900 },
  {
    id: 'video-zion',
    type: 'video',
    src: zionVideo,
    poster: zionPoster,
    startAt: 8.6,
    position: '50% 50%',
    alt: 'ZION website recording',
  },
  { id: 'creatives-d', type: 'creatives', offset: 0.75, phase: 1350 },
];
