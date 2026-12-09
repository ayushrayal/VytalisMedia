import { useLayoutEffect, useRef } from 'react';
import { PROCESS_STEPS } from '../../data/process';
import { useGsap } from '../animations/useGsap';
import { buildJourney, fillForProgress } from './journeyPath';
import MediaShowcase from './MediaShowcase';
import { STAGE_ILLUSTRATIONS } from './StageIllustrations';

// Stops alternate right / left; Strategy and Test get an orbit where it fits.
const LOOP_STOPS = new Set([1, 3]);

/**
 * Builds the path from the measured stop positions (every breakpoint, rebuilt
 * on resize) and keeps the yellow progress and reached stages in sync with
 * `progressRef` (0–1 scroll progress through the journey).
 */
function useJourneyGeometry(journeyRef, progressRef, reachedAllRef, applyRef) {
  useLayoutEffect(() => {
    const journey = journeyRef.current;
    if (!journey) return undefined;

    const svg = journey.querySelector('.journey-svg');
    const track = journey.querySelector('.journey-track');
    const progress = journey.querySelector('.journey-progress');
    const startDot = journey.querySelector('.journey-dot.is-start');
    const endDot = journey.querySelector('.journey-dot.is-end');
    const steps = [...journey.querySelectorAll('.journey-step')];
    const geo = { length: 0, stops: [], knots: [] };
    let lastKey = '';

    const apply = () => {
      const total = geo.length;
      if (!total) return;
      const fill = reachedAllRef.current ? 1 : fillForProgress(progressRef.current, geo.knots);
      progress.style.strokeDasharray = `${total} ${total}`;
      progress.style.strokeDashoffset = `${total * (1 - fill)}`;
      progress.style.opacity = fill > 0.001 ? '1' : '0';
      endDot.classList.toggle('is-reached', fill >= 0.999);
      steps.forEach((step, i) => {
        step.classList.toggle('is-reached', fill >= geo.stops[i].f0 - 0.002);
      });
    };

    const build = () => {
      const box = journey.getBoundingClientRect();
      const width = journey.clientWidth;
      const height = journey.clientHeight;
      if (!width || !height) return;

      const stops = steps.map((step, i) => {
        const r = step.querySelector('.journey-stop').getBoundingClientRect();
        return {
          x: r.left - box.left + r.width / 2,
          y: r.top - box.top + r.height / 2,
          r: r.width / 2,
          loop: LOOP_STOPS.has(i),
        };
      });
      const stroke = parseFloat(getComputedStyle(track).strokeWidth) || 24;
      const key = [width, height, stroke, ...stops.map((s) => `${s.x.toFixed(1)},${s.y.toFixed(1)}`)].join('|');
      if (key === lastKey) return;
      lastKey = key;

      const j = buildJourney({ width, height, stops, stroke });
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      track.setAttribute('d', j.d);
      progress.setAttribute('d', j.d);
      [
        [startDot, j.start],
        [endDot, j.end],
      ].forEach(([dot, p]) => {
        dot.setAttribute('cx', p.x.toFixed(1));
        dot.setAttribute('cy', p.y.toFixed(1));
        dot.setAttribute('r', (stroke * 0.62).toFixed(1));
      });
      geo.length = track.getTotalLength();
      geo.stops = j.stops;
      geo.knots = j.knots;
      apply();
    };

    applyRef.current = apply;
    build();
    const observer = new ResizeObserver(build);
    observer.observe(journey);
    document.fonts?.ready.then(build).catch(() => {});

    return () => {
      observer.disconnect();
      applyRef.current = () => {};
    };
  }, [journeyRef, progressRef, reachedAllRef, applyRef]);
}

/**
 * Approach: an illustrated growth journey. One thick path swings across the
 * section through five stops; yellow draws along it with the visitor's scroll
 * (GSAP ScrollTrigger, scrubbed, no pinning) and each stage's illustration plays
 * as the yellow reaches it. Fully drawn and static under reduced motion.
 */
export default function Process() {
  const sectionRef = useRef(null);
  const journeyRef = useRef(null);
  const progressRef = useRef(0);
  const reachedAllRef = useRef(false);
  const applyRef = useRef(() => {});

  useJourneyGeometry(journeyRef, progressRef, reachedAllRef, applyRef);

  useGsap(
    sectionRef,
    (gsap, ScrollTrigger, mm) => {
      mm.add('(prefers-reduced-motion: reduce)', () => {
        reachedAllRef.current = true;
        applyRef.current();
        return () => {
          reachedAllRef.current = false;
        };
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const proxy = { p: progressRef.current };
        gsap.to(proxy, {
          p: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.journey',
            start: 'top 62%',
            end: 'bottom 62%',
            scrub: 0.5,
          },
          onUpdate: () => {
            progressRef.current = proxy.p;
            applyRef.current();
          },
        });

        const tiles = gsap.utils.toArray('.studio-tile');
        tiles.forEach((tile) => {
          const speed = Number(tile.dataset.parallax || 0);
          gsap.fromTo(
            tile,
            { y: -speed },
            {
              y: speed,
              ease: 'none',
              scrollTrigger: {
                trigger: '.studio-tiles',
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });
      });
    },
    []
  );

  return (
    <section
      ref={sectionRef}
      className="section light-section pad approach-section"
      id="process"
    >
      <div className="eyebrow rv">Approach</div>
      <h2 className="section-title journey-title rv">
        Audit to scale,
        <br />
        <em>five moves.</em>
      </h2>

      <div ref={journeyRef} className="journey">
        <svg className="journey-svg" aria-hidden="true" focusable="false">
          <path className="journey-track" />
          <path className="journey-progress" />
          <circle className="journey-dot is-start" r="0" />
          <circle className="journey-dot is-end" r="0" />
        </svg>

        <ol className="journey-list">
          {PROCESS_STEPS.map((step, i) => {
            const Illustration = STAGE_ILLUSTRATIONS[i];
            return (
              <li
                key={step.num}
                className={`journey-step ${i % 2 === 0 ? 'is-right' : 'is-left'} is-stage-${i + 1}`}
              >
                <div className="journey-copy">
                  <span className="journey-num" aria-hidden="true">
                    {step.num}
                  </span>
                  <h3>
                    <span className="sr-only">Step {step.num}: </span>
                    {step.title}
                  </h3>
                  <p>{step.description}</p>
                </div>
                <div className="journey-stop" aria-hidden="true">
                  {Illustration ? <Illustration /> : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <MediaShowcase />
    </section>
  );
}
