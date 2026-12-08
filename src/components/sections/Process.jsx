import { useLayoutEffect, useRef } from 'react';
import { PROCESS_STEPS, STUDIO_TILES } from '../../data/process';
import { useViewportTier } from '../../hooks/useViewportTier';
import { useGsap } from '../animations/useGsap';
import {
  WIDE_JOURNEY,
  compactJourneyPoints,
  fillForProgress,
  lengthFractions,
  smoothPath,
} from './journeyPath';

const COMPACT_GUTTER = 56;

/**
 * Keeps the yellow progress stroke and the reached steps in sync with
 * `progressRef` (0–1 scroll progress). Wide: authored geometry. Compact: path
 * rebuilt from the measured marker positions on resize.
 */
function useJourneyGeometry(journeyRef, isWide, progressRef, reachedAllRef, applyRef) {
  useLayoutEffect(() => {
    const journey = journeyRef.current;
    if (!journey) return undefined;

    const svg = journey.querySelector('.journey-svg');
    const track = journey.querySelector('.journey-track');
    const progress = journey.querySelector('.journey-progress');
    const steps = [...journey.querySelectorAll('.journey-step')];
    const geometry = { length: 0, fractions: [], knots: [] };

    const apply = () => {
      const total = geometry.length;
      if (!total) return;
      const fill = reachedAllRef.current ? 1 : fillForProgress(progressRef.current, geometry.knots);
      progress.style.strokeDasharray = `${total} ${total}`;
      progress.style.strokeDashoffset = `${total * (1 - fill)}`;
      progress.style.opacity = fill > 0.001 ? '1' : '0';
      steps.forEach((step, i) => {
        step.classList.toggle('is-reached', fill >= geometry.fractions[i] - 0.004);
      });
    };

    const measureGeometry = (markers, height) => {
      geometry.length = track.getTotalLength();
      geometry.fractions = lengthFractions(track, markers);
      geometry.knots = markers.map((m, i) => ({ v: m.y / height, f: geometry.fractions[i] }));
      apply();
    };

    applyRef.current = apply;

    if (isWide) {
      measureGeometry(WIDE_JOURNEY.markers, WIDE_JOURNEY.height);
      return () => {
        applyRef.current = () => {};
      };
    }

    const build = () => {
      const width = journey.clientWidth;
      const height = journey.clientHeight;
      if (!width || !height) return;
      const markers = steps.map((step) => {
        const marker = step.querySelector('.journey-marker');
        return {
          x: step.offsetLeft + marker.offsetLeft + marker.offsetWidth / 2,
          y: step.offsetTop + marker.offsetTop + marker.offsetHeight / 2,
        };
      });
      const d = smoothPath(compactJourneyPoints(markers, COMPACT_GUTTER));
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      track.setAttribute('d', d);
      progress.setAttribute('d', d);
      measureGeometry(markers, height);
    };

    build();
    const observer = new ResizeObserver(build);
    observer.observe(journey);
    document.fonts?.ready.then(build).catch(() => {});

    return () => {
      observer.disconnect();
      applyRef.current = () => {};
    };
  }, [journeyRef, isWide, progressRef, reachedAllRef, applyRef]);
}

/**
 * Approach: a thick curved journey path through the process steps. Yellow fills
 * the path from its start as the section scrolls (GSAP ScrollTrigger), reaching
 * each marker in turn and the whole path at the final step. Fully filled and
 * static under reduced motion.
 */
export default function Process() {
  const sectionRef = useRef(null);
  const journeyRef = useRef(null);
  const progressRef = useRef(0);
  const reachedAllRef = useRef(false);
  const applyRef = useRef(() => {});
  const tier = useViewportTier();
  // The authored curve needs ≥1024px; tablets and phones use the vertical journey.
  const isWide = tier === 'wide';

  useJourneyGeometry(journeyRef, isWide, progressRef, reachedAllRef, applyRef);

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

      <div ref={journeyRef} className={`journey ${isWide ? 'is-wide' : 'is-compact'}`}>
        <svg
          className="journey-svg"
          viewBox={isWide ? `0 0 ${WIDE_JOURNEY.width} ${WIDE_JOURNEY.height}` : undefined}
          aria-hidden="true"
          focusable="false"
        >
          <path className="journey-track" d={isWide ? WIDE_JOURNEY.d : undefined} />
          <path className="journey-progress" d={isWide ? WIDE_JOURNEY.d : undefined} />
        </svg>

        <ol className="journey-list">
          {PROCESS_STEPS.map((step, i) => {
            const m = WIDE_JOURNEY.markers[i];
            const style = isWide
              ? { '--mx': m.x / WIDE_JOURNEY.width, '--my': m.y / WIDE_JOURNEY.height }
              : undefined;
            return (
              <li
                key={step.num}
                className={`journey-step${isWide ? ` is-${m.side}` : ''}`}
                style={style}
              >
                <span className="journey-marker" aria-hidden="true">
                  {step.num}
                </span>
                <div className="journey-copy">
                  <h3>
                    <span className="sr-only">Step {step.num}: </span>
                    {step.title}
                  </h3>
                  <p>{step.description}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="studio-tiles">
        {STUDIO_TILES.map((tile) => (
          <div
            key={tile.id}
            className="studio-tile"
            data-parallax={tile.parallax}
          >
            <span>{tile.title}</span>
            <span className="studio-tile-tag">{tile.tag}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
