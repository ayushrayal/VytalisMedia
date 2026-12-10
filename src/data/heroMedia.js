// Hero gallery media: the four client brands' creatives.
// Sources: VM/Hero Section Images and Video/0{1-4}Brand (originals untouched).
// Images are 720px WebP; videos are square H.264 crops at 540px (360px for
// phones and tablets) with no audio track (they always play muted) and a
// poster frame.

import brand1Image720 from '../assets/media/hero-brands/brand1-image-720.webp';
import brand1Video1 from '../assets/media/hero-brands/brand1-video1.mp4';
import brand1Video1Small from '../assets/media/hero-brands/brand1-video1-360.mp4';
import brand1Video1Poster from '../assets/media/hero-brands/brand1-video1-poster.webp';
import brand1Video2 from '../assets/media/hero-brands/brand1-video2.mp4';
import brand1Video2Small from '../assets/media/hero-brands/brand1-video2-360.mp4';
import brand1Video2Poster from '../assets/media/hero-brands/brand1-video2-poster.webp';

import brand2Image720 from '../assets/media/hero-brands/brand2-image-720.webp';
import brand2Video1 from '../assets/media/hero-brands/brand2-video1.mp4';
import brand2Video1Small from '../assets/media/hero-brands/brand2-video1-360.mp4';
import brand2Video1Poster from '../assets/media/hero-brands/brand2-video1-poster.webp';
import brand2Video2 from '../assets/media/hero-brands/brand2-video2.mp4';
import brand2Video2Small from '../assets/media/hero-brands/brand2-video2-360.mp4';
import brand2Video2Poster from '../assets/media/hero-brands/brand2-video2-poster.webp';

import brand3Image1720 from '../assets/media/hero-brands/brand3-image1-720.webp';
import brand3Image2720 from '../assets/media/hero-brands/brand3-image2-720.webp';
import brand3Image3720 from '../assets/media/hero-brands/brand3-image3-720.webp';

import brand4Image1720 from '../assets/media/hero-brands/brand4-image1-720.webp';
import brand4Image2720 from '../assets/media/hero-brands/brand4-image2-720.webp';
import brand4Image3720 from '../assets/media/hero-brands/brand4-image3-720.webp';

const image = (src, alt) => ({ src, alt, position: '50% 50%' });
const video = (src, srcSmall, poster, alt) => ({
  type: 'video',
  src,
  srcSmall,
  poster,
  posterSmall: poster,
  position: '50% 50%',
  alt,
});

/**
 * Hero tilted gallery (TiltedGridHero): the four brands' creatives as one
 * continuous conveyor, in this order, looping after the last item. Each brand
 * has exactly three assets, so every supplied asset appears once per loop.
 *
 *   1–4:  Brand 1 video 1 · Brand 2 image   · Brand 3 image 1 · Brand 4 image 1
 *   5–8:  Brand 1 image   · Brand 2 video 1 · Brand 3 image 2 · Brand 4 image 2
 *   9–12: Brand 1 video 2 · Brand 2 video 2 · Brand 3 image 3 · Brand 4 image 3
 *
 * Images: { src, alt, position? }
 * Videos: { type: 'video', src, srcSmall?, poster, posterSmall?, startAt?, position?, alt }
 */
export const HERO_GALLERY = [
  video(brand1Video1, brand1Video1Small, brand1Video1Poster, 'Foot and calf massager product film'),
  image(brand2Image720, 'Calf massager offer ad creative'),
  image(brand3Image1720, 'Dating app ad creative: Connection level unlocked'),
  image(brand4Image1720, 'Styling app billboard ad creative'),

  image(brand1Image720, 'Foot massager ad creative'),
  video(brand2Video1, brand2Video1Small, brand2Video1Poster, 'Mini massage gun UGC video'),
  image(brand3Image2720, 'Dating app ad creative: Meet someone new'),
  image(brand4Image2720, 'Styling app ad creative: Small styling choices make a difference'),

  video(brand1Video2, brand1Video2Small, brand1Video2Poster, 'Full-body vibration massager UGC video'),
  video(brand2Video2, brand2Video2Small, brand2Video2Poster, 'Calf massager UGC video'),
  image(brand3Image3720, 'Oodle dating app ad creative'),
  image(brand4Image3720, 'Styling app before-and-after ad creative'),
];
