import { useRef, useState } from 'react';
import { HERO_STATS } from '../../data/navigation';
import { useGsap } from '../animations/useGsap';
import Button from '../common/Button';
import HeroSphere from './HeroSphere';

const HEADLINE_WORDS = [
  { text: 'We', italic: false },
  { text: 'fix', italic: false },
  { text: 'what', italic: false },
  { text: 'stops', italic: false },
  { text: 'brands', italic: false },
  { text: 'from', italic: false },
  { text: 'scaling.', italic: true },
];

/**
 * Cinematic Hero section with Three.js particle sphere, choreographed GSAP entrance,
 * and animated performance benchmarks.
 */
export default function Hero({ isReady }) {
  const heroRef = useRef(null);
  const [statValues, setStatValues] = useState(() =>
    HERO_STATS.map((s) => (0).toFixed(s.decimals))
  );

  useGsap(
    heroRef,
    (gsap, _ScrollTrigger, mm) => {
      if (!isReady) return;

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set('.hero-word', { yPercent: 0 });
        gsap.set(['.hero-badge', '.hero-copy', '.hero-cta-group', '.hero-stat'], {
          opacity: 1,
          y: 0,
        });
        setStatValues(HERO_STATS.map((s) => s.value.toFixed(s.decimals)));
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.fromTo(
          '.hero-badge',
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.65 }
        )
          .fromTo(
            '.hero-word',
            { yPercent: 112 },
            {
              yPercent: 0,
              duration: 0.95,
              stagger: 0.06,
              ease: 'power4.out',
            },
            '-=0.35'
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
      <HeroSphere />

      <div className="hero-inner pad">
        <span className="hero-badge">
          <span className="hero-badge-dot" aria-hidden="true" />
          Performance marketing agency · Taking on select brands this quarter
        </span>

        <h1 aria-label="We fix what stops brands from scaling.">
          {HEADLINE_WORDS.map((word, index) => (
            <span key={word.text} className="word-wrap">
              <span className="word-inner hero-word">
                {word.italic ? <em>{word.text}</em> : word.text}
              </span>
              {index < HEADLINE_WORDS.length - 1 ? '\u00A0' : ''}
            </span>
          ))}
        </h1>

        <div className="hero-row">
          <div>
            <p className="hero-copy">
              Meta ads, performance creative, CRO and in-house UGC shoots — one
              team, one system, built around your profit.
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
