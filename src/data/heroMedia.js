import jsbWellnessVideo from '../assets/media/hero/hero-jsb-wellness.mp4';
import tpcVideo from '../assets/media/hero/hero-tpc.mp4';
import zionVideo from '../assets/media/hero/hero-zion.mp4';
import jsbWellnessPoster from '../assets/media/posters/hero-jsb-wellness.webp';
import tpcPoster from '../assets/media/posters/hero-tpc.webp';
import zionPoster from '../assets/media/posters/hero-zion.webp';
import ugcPoster from '../assets/media/posters/showcase-video.webp';
// Phone versions (480×360, 24 fps; originals untouched): used on small screens.
import jsbWellnessVideoSmall from '../assets/media/optimized/hero-jsb-wellness-sm.mp4';
import tpcVideoSmall from '../assets/media/optimized/hero-tpc-sm.mp4';
import zionVideoSmall from '../assets/media/optimized/hero-zion-sm.mp4';
import jsbWellnessPosterSmall from '../assets/media/optimized/hero-jsb-wellness-sm.webp';
import tpcPosterSmall from '../assets/media/optimized/hero-tpc-sm.webp';
import zionPosterSmall from '../assets/media/optimized/hero-zion-sm.webp';
import { CREATIVES, SHOWCASE_POSTER_SMALL, SHOWCASE_VIDEO, SHOWCASE_VIDEO_SMALL } from './media';

/**
 * Hero tilted gallery: real client work only.
 *
 * Images: { src, alt, position? }
 * Videos: { type: 'video', src, srcSmall?, poster, posterSmall?, startAt?, position?, alt }
 * (`srcSmall` / `posterSmall` are lighter versions used on phone-sized screens.)
 *
 * Tiles are square, so `position` (CSS object-position) picks which part of a
 * non-square image or video stays in frame; nothing is ever stretched. Videos
 * play muted inside the curved tiles; `startAt` (seconds) skips the
 * page-loading frames at the start of the recordings and is where the loop
 * restarts; `poster` (that same frame) shows until the video is ready and stays
 * if it fails to load. Add, remove or reorder entries freely.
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

/** Client videos: the website recordings and the UGC video. */
const VIDEOS = [
  {
    type: 'video',
    src: jsbWellnessVideo,
    srcSmall: jsbWellnessVideoSmall,
    posterSmall: jsbWellnessPosterSmall,
    poster: jsbWellnessPoster,
    startAt: 4.4,
    position: '30% 50%',
    alt: 'JSB Wellness website recording',
  },
  {
    type: 'video',
    src: tpcVideo,
    srcSmall: tpcVideoSmall,
    posterSmall: tpcPosterSmall,
    poster: tpcPoster,
    startAt: 6.4,
    position: '50% 50%',
    alt: 'The Pain Company website recording',
  },
  {
    type: 'video',
    src: SHOWCASE_VIDEO,
    srcSmall: SHOWCASE_VIDEO_SMALL,
    posterSmall: SHOWCASE_POSTER_SMALL,
    poster: ugcPoster,
    startAt: 0,
    position: '50% 20%',
    alt: 'UGC video for The Pain Company',
  },
  {
    type: 'video',
    src: zionVideo,
    srcSmall: zionVideoSmall,
    posterSmall: zionPosterSmall,
    poster: zionPoster,
    startAt: 8.6,
    position: '50% 50%',
    alt: 'ZION website recording',
  },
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

export const HERO_GALLERY = interleave(OODLE_CREATIVES, VIDEOS, HERO_CREATIVES, CREATIVES);
