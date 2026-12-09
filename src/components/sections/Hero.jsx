import { useRef } from 'react';
import { useGsap } from '../animations/useGsap';
import { HERO_GALLERY } from '../../data/heroMedia';
import { useViewportTier } from '../../hooks/useViewportTier';
import TiltedGridHero from '../common/TiltedGridHero';

// Rendered as one sentence; each service is kept on a single line so the list
// scans cleanly and never breaks mid-name.
const HERO_SERVICES = [
  'Meta Ads',
  'Landing Pages & CRO',
  'Creative Strategy',
  'In-House UGC Production',
];

// Two lines; the last word carries the yellow accent.
const HEADLINE_LINES = [
  [{ text: 'From' }, { text: 'Vision' }],
  [{ text: 'to' }, { text: 'Execution.', accent: true }],
];

// Gallery geometry per viewport tier: tile size (% of gallery height), edge
// curve (degrees), edge fade (%), slices per tile, seconds per tile and how
// many videos may play at once.
// Slices: enough facets for the curve to read as smooth at each size (each
// slice is its own 3D layer, so fewer is much cheaper to composite).
// maxPlaying: videos decoded at once; phones and tablets play only the one
// nearest the centre.
const GALLERY_TIERS = {
  wide: { tileHeight: 56, curve: 60, fade: 9, slices: 12, speed: 3.4, maxPlaying: 2, drawFps: 30 },
  medium: { tileHeight: 54, curve: 56, fade: 8, slices: 10, speed: 3.2, maxPlaying: 1, drawFps: 30 },
  compact: { tileHeight: 60, curve: 50, fade: 6, slices: 8, speed: 3, maxPlaying: 1, drawFps: 24 },
};

/**
 * Hero: "From Vision to Execution.", a full-width tilted gallery of real client
 * work curving round a cylinder (TiltedGridHero), then the service line.
 * Entrance is choreographed with GSAP once the preloader has finished.
 */
export default function Hero({ isReady }) {
  const heroRef = useRef(null);
  const tier = useViewportTier();
  const gallery = GALLERY_TIERS[tier] ?? GALLERY_TIERS.wide;

  useGsap(
    heroRef,
    (gsap, _ScrollTrigger, mm) => {
      if (!isReady) return;

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set('.hero-word', { yPercent: 0 });
        gsap.set(['.hero-gallery', '.hero-copy'], { opacity: 1, y: 0 });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: 'power3.out' } })
          .fromTo(
            '.hero-word',
            { yPercent: 112 },
            { yPercent: 0, duration: 0.95, stagger: 0.07, ease: 'power4.out' }
          )
          .fromTo(
            '.hero-gallery',
            { opacity: 0 },
            { opacity: 1, duration: 1.2, ease: 'power2.out' },
            '-=0.55'
          )
          .fromTo('.hero-copy', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7 }, '-=0.8');
      });
    },
    [isReady]
  );

  return (
    <section ref={heroRef} className="hero" id="top">
      <div className="hero-inner">
        <h1 aria-label="From Vision to Execution.">
          {HEADLINE_LINES.map((line) => (
            <span key={line.map((w) => w.text).join('-')} className="hero-line" aria-hidden="true">
              {line.map((word, i) => (
                <span key={word.text} className="word-wrap">
                  <span className={`word-inner hero-word${word.accent ? ' hero-accent' : ''}`}>
                    {word.text}
                  </span>
                  {i < line.length - 1 ? ' ' : null}
                </span>
              ))}
            </span>
          ))}
        </h1>
      </div>

      <div className="hero-gallery">
        <TiltedGridHero
          className="hero-gallery-stage"
          images={HERO_GALLERY}
          aspectRatio={1}
          gap={8}
          axis={50}
          tileHeight={gallery.tileHeight}
          curve={gallery.curve}
          fade={gallery.fade}
          slices={gallery.slices}
          speed={gallery.speed}
          maxPlaying={gallery.maxPlaying}
          drawFps={gallery.drawFps}
          preferSmall={tier !== 'wide'}
          fadeColor="var(--k)"
        />
      </div>

      <div className="hero-inner">
        <p className="hero-copy">
          {HERO_SERVICES.map((service, index) => {
            const isLast = index === HERO_SERVICES.length - 1;
            return (
              <span key={service}>
                {isLast ? 'and ' : ''}
                <span className="hero-service">{service}</span>
                {isLast ? '.' : ', '}
              </span>
            );
          })}
        </p>
      </div>
    </section>
  );
}
