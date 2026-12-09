import { useRef } from 'react';
import { useGsap } from '../animations/useGsap';
import Button from '../common/Button';
import HeroShowcase from './HeroShowcase';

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

/**
 * Media-led hero: centred "From Vision to Execution." headline, a 3D carousel of
 * real client work (website recordings, UGC, ad creatives), the service line and CTAs.
 * Entrance is choreographed with GSAP once the preloader has finished.
 */
export default function Hero({ isReady }) {
  const heroRef = useRef(null);

  useGsap(
    heroRef,
    (gsap, _ScrollTrigger, mm) => {
      if (!isReady) return;

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set('.hero-word', { yPercent: 0 });
        gsap.set(['.hero-carousel', '.hero-copy', '.hero-cta-group'], { opacity: 1, y: 0 });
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
            '.hero-carousel',
            { opacity: 0, y: 36 },
            { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out', clearProps: 'transform' },
            '-=0.55'
          )
          .fromTo(
            ['.hero-copy', '.hero-cta-group'],
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.7, stagger: 0.1 },
            '-=0.6'
          );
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

      <HeroShowcase />

      <div className="hero-inner hero-foot">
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
        <div className="hero-cta-group">
          <Button variant="y" href="#book">
            Book a strategy call →
          </Button>
          <Button variant="g" href="#work">
            View our work →
          </Button>
        </div>
      </div>
    </section>
  );
}
