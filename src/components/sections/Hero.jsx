import { Fragment, useRef, useState } from 'react';
import { HERO_STATS } from '../../data/navigation';
import { useGsap } from '../animations/useGsap';
import Button from '../common/Button';
import HeroSphere from './HeroSphere';

// Rendered as one sentence; each service is kept on a single line so the list
// scans cleanly and never breaks mid-name.
const HERO_SERVICES = [
  'Meta Ads',
  'Landing Pages & CRO',
  'Creative Strategy',
  'In-House UGC Production',
];

// Desktop composition: exactly three lines. Below 700px the lines flow inline
// and wrap naturally (see .hero-line in responsive.css).
const HEADLINE_LINES = [
  [{ text: 'We' }, { text: 'fix' }, { text: 'what' }],
  [{ text: 'stops' }, { text: 'brands' }, { text: 'from' }],
  [{ text: 'scaling.', italic: true }],
];

/**
 * Cinematic Hero section with Three.js particle sphere, choreographed GSAP entrance,
 * and animated performance benchmarks.
 */
export default function Hero({ isReady }) {
  const heroRef = useRef(null);
  const contentRef = useRef(null);
  const [statValues, setStatValues] = useState(() =>
    HERO_STATS.map((s) => (0).toFixed(s.decimals))
  );

  useGsap(
    heroRef,
    (gsap, _ScrollTrigger, mm) => {
      if (!isReady) return;

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set('.hero-word', { yPercent: 0 });
        gsap.set(['.hero-copy', '.hero-cta-group', '.hero-stat'], {
          opacity: 1,
          y: 0,
        });
        setStatValues(HERO_STATS.map((s) => s.value.toFixed(s.decimals)));
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.fromTo(
          '.hero-word',
          { yPercent: 112 },
          {
            yPercent: 0,
            duration: 0.95,
            stagger: 0.06,
            ease: 'power4.out',
          }
        )
          .fromTo(
            ['.hero-copy', '.hero-cta-group'],
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.75, stagger: 0.1 },
            '-=0.55'
          )
          .fromTo(
            '.hero-stat',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 },
            '-=0.45'
          );

        HERO_STATS.forEach((stat, idx) => {
          const tracker = { val: 0 };
          gsap.to(tracker, {
            val: stat.value,
            duration: 1.5,
            delay: 0.35 + idx * 0.08,
            ease: 'power3.out',
            onUpdate: () => {
              setStatValues((prev) => {
                const next = [...prev];
                next[idx] = tracker.val.toFixed(stat.decimals);
                return next;
              });
            },
          });
        });
      });
    },
    [isReady]
  );

  return (
    <section ref={heroRef} className="hero" id="top">
      <div className="aurora aurora-a" aria-hidden="true" />
      <div className="aurora aurora-b" aria-hidden="true" />
      <div className="hero-ghost" aria-hidden="true">
        VYTALIS
      </div>
      <HeroSphere contentRef={contentRef} />

      <div ref={contentRef} className="hero-inner pad">
        <h1 aria-label="We fix what stops brands from scaling.">
          {HEADLINE_LINES.map((line, lineIndex) => (
            <Fragment key={line.map((w) => w.text).join('-')}>
              {lineIndex > 0 ? ' ' : null}
              <span className="hero-line">
                {line.map((word, wordIndex) => (
                  <span key={word.text} className="word-wrap">
                    <span className="word-inner hero-word">
                      {word.italic ? <em>{word.text}</em> : word.text}
                    </span>
                    {wordIndex < line.length - 1 ? '\u00A0' : null}
                  </span>
                ))}
              </span>
            </Fragment>
          ))}
        </h1>

        <div className="hero-row">
          <div>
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
              <Button variant="g" href="#roi">
                Calculate your potential
              </Button>
            </div>
          </div>
        </div>

        <div className="hero-stats">
          {HERO_STATS.map((stat, idx) => (
            <div key={stat.label} className="hero-stat">
              <b>
                {stat.prefix}
                {statValues[idx]}
                {stat.suffix}
              </b>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
