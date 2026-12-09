import jsbWellnessPoster from '../assets/media/posters/hero-jsb-wellness.webp';
import tpcPoster from '../assets/media/posters/hero-tpc.webp';
import zionPoster from '../assets/media/posters/hero-zion.webp';
import ugcPoster from '../assets/media/posters/showcase-video.webp';
import { CREATIVES } from './media';

/**
 * Hero tilted gallery: real client work only.
 *
 * Each entry: { src, alt, position? }. Tiles are square, so `position`
 * (CSS object-position) picks which part of a non-square image stays in frame;
 * images are never stretched. Videos appear as their poster frame (a clean
 * frame from the recording). Add, remove or reorder entries freely.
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

/** Video stills (poster frames of the client recordings). */
const VIDEO_STILLS = [
  { src: jsbWellnessPoster, alt: 'JSB Wellness website', position: '30% 50%' },
  { src: tpcPoster, alt: 'The Pain Company website', position: '50% 50%' },
  { src: ugcPoster, alt: 'UGC video for The Pain Company', position: '50% 20%' },
  { src: zionPoster, alt: 'ZION website', position: '50% 50%' },
];

/** Interleaves the lists so brands and formats keep alternating. */
function interleave(...lists) {
  const out = [];
  const max = Math.max(...lists.map((list) => list.length));
  for (let i = 0; i < max; i += 1) {
    lists.forEach((list) => {
      if (list[i]) out.push(list[i]);
    });
  }
  return out;
}

export const HERO_GALLERY = interleave(OODLE_CREATIVES, VIDEO_STILLS, HERO_CREATIVES, CREATIVES);
