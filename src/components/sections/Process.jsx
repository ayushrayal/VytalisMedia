import { useId, useLayoutEffect, useRef } from 'react';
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
function useJourneyGeometry(journeyRef, progressRef, reachedAllRef, applyRef, endRef) {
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
      endRef.current = { x: j.end.x, y: j.end.y, stroke, version: (endRef.current?.version || 0) + 1 };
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
  }, [journeyRef, progressRef, reachedAllRef, applyRef, endRef]);
}

/** Smooth closed curve through points (Catmull-Rom → cubic Béziers). */
function closedPath(points) {
  const n = points.length;
  const f = (v) => Math.round(v * 10) / 10;
  let d = `M${f(points[0].x)} ${f(points[0].y)}`;
  for (let i = 0; i < n; i += 1) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    d += ` C${f(p1.x + (p2.x - p0.x) / 6)} ${f(p1.y + (p2.y - p0.y) / 6)} ${f(p2.x - (p3.x - p1.x) / 6)} ${f(p2.y - (p3.y - p1.y) / 6)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return `${d}Z`;
}

/**
 * The yellow flood under the journey: a band behind the media showcase with an
 * organic wave on top (its crest sits exactly where the path ends) and a gentle
 * wave at the bottom. Scroll progress grows a softly rippling blob outward from
 * the path's end until it fills the band, so the path appears to pour into it.
 * One SVG path is rewritten per scroll update; nothing runs while idle.
 * Returns `setFlood(p)` (p: 0–1).
 */
function useFlood(sectionRef, journeyRef, endRef, floodRef) {
  const state = useRef({ ready: false, p: 0 });

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const journey = journeyRef.current;
    const flood = floodRef.current;
    if (!section || !journey || !flood) return undefined;
    const svg = flood.querySelector('svg');
    const clip = flood.querySelector('.flood-clip');
    const fill = flood.querySelector('.flood-fill');
    const showcase = section.querySelector('.media-showcase');
    let lastKey = '';

    const draw = () => {
      const st = state.current;
      if (!st.ready) return;
      const p = Math.min(1, Math.max(0, st.p));
      if (p <= 0.001) {
        fill.setAttribute('d', '');
        return;
      }
      // Ease out: the flood spreads quickly at first, then settles.
      const e = 1 - (1 - p) ** 2.2;
      const r = st.r0 + (st.rMax - st.r0) * e;
      const phase = p * 2.4;
      const pts = [];
      const count = 56;
      for (let i = 0; i < count; i += 1) {
        const a = (Math.PI * 2 * i) / count;
        const wobble = 1 + 0.07 * Math.sin(3 * a + phase) + 0.04 * Math.sin(5 * a - phase * 1.4);
        pts.push({ x: st.ox + Math.cos(a) * r * wobble, y: st.oy + Math.sin(a) * r * wobble });
      }
      fill.setAttribute('d', closedPath(pts));
    };

    const build = () => {
      const end = endRef.current;
      if (!end) return;
      const sBox = section.getBoundingClientRect();
      const jBox = journey.getBoundingClientRect();
      const width = section.clientWidth;
      const sectionH = section.offsetHeight;
      const endX = jBox.left - sBox.left + end.x;
      const endY = jBox.top - sBox.top + end.y;
      const lift = end.stroke * 0.9;
      const amp = Math.max(14, Math.min(34, width * 0.022));
      const top = Math.round(endY - lift - 2);
      const height = Math.max(0, sectionH - top);
      const key = [width, sectionH, Math.round(endX), top, end.version].join('|');
      if (key === lastKey) return;
      lastKey = key;

      flood.style.top = `${top}px`;
      flood.style.height = `${height}px`;
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

      // Origin = the path's end, in flood coordinates.
      const ox = endX;
      const oy = endY - top;

      // Bottom edge sits below the showcase tiles (plus their parallax drift).
      const tilesBottom = showcase ? showcase.getBoundingClientRect().bottom - sBox.top - top : height * 0.85;
      const bottomBase = Math.min(height - 4, Math.max(tilesBottom + 70, height - amp * 3));

      const lambda = Math.max(320, width / 1.45);
      const topY = (x) => oy - lift + amp * (1 - Math.cos((2 * Math.PI * (x - ox)) / lambda)) + amp * 0.35 * (1 - Math.cos((2 * Math.PI * (x - ox)) / (lambda * 0.43)));
      const bottomY = (x) => bottomBase - amp * 0.7 * (1 + Math.sin((2 * Math.PI * x) / (lambda * 1.2) + 1.1));
      const step = 8;
      let d = `M0 ${topY(0).toFixed(1)}`;
      for (let x = step; x < width + step; x += step) d += ` L${Math.min(x, width)} ${topY(Math.min(x, width)).toFixed(1)}`;
      d += ` L${width} ${bottomY(width).toFixed(1)}`;
      for (let x = width - step; x > -step; x -= step) d += ` L${Math.max(x, 0)} ${bottomY(Math.max(x, 0)).toFixed(1)}`;
      clip.setAttribute('d', `${d}Z`);

      const far = Math.max(
        Math.hypot(ox, oy),
        Math.hypot(width - ox, oy),
        Math.hypot(ox, height - oy),
        Math.hypot(width - ox, height - oy)
      );
      Object.assign(state.current, { ready: true, ox, oy, r0: end.stroke * 0.5, rMax: far / 0.86 });
      draw();
    };

    state.current.draw = draw;
    state.current.build = build;
    build();
    const observer = new ResizeObserver(build);
    observer.observe(section);
    observer.observe(journey);
    return () => {
      observer.disconnect();
      state.current.draw = null;
      state.current.build = null;
    };
  }, [sectionRef, journeyRef, endRef, floodRef]);

  return (p) => {
    state.current.p = p;
    state.current.build?.();
    state.current.draw?.();
  };
}

/**
 * Approach: an illustrated growth journey. One thick path swings across the
 * section through five stops; yellow draws along it with the visitor's scroll
 * (GSAP ScrollTrigger, scrubbed, no pinning) and each stage's illustration plays
 * as the yellow reaches it. As the path completes it pours into a yellow flood
 * that fills the background behind the media showcase. Fully drawn and static
 * under reduced motion.
 */
export default function Process() {
  const sectionRef = useRef(null);
  const journeyRef = useRef(null);
  const progressRef = useRef(0);
  const reachedAllRef = useRef(false);
  const applyRef = useRef(() => {});
  const endRef = useRef(null);
  const floodRef = useRef(null);
  const floodClipId = `flood-clip-${useId().replace(/:/g, '')}`;

  useJourneyGeometry(journeyRef, progressRef, reachedAllRef, applyRef, endRef);
  const setFlood = useFlood(sectionRef, journeyRef, endRef, floodRef);

  useGsap(
    sectionRef,
    (gsap, ScrollTrigger, mm) => {
      mm.add('(prefers-reduced-motion: reduce)', () => {
        reachedAllRef.current = true;
        applyRef.current();
        setFlood(1);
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

        // The flood starts as the path finishes and fills the band while the
        // showcase scrolls into view; scrubbed both ways with the scroll.
        const flood = { p: 0 };
        gsap.to(flood, {
          p: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.approach-flood',
            start: 'top 82%',
            end: 'top 8%',
            scrub: 0.6,
          },
          onUpdate: () => setFlood(flood.p),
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
      <div ref={floodRef} className="approach-flood" aria-hidden="true">
        <svg focusable="false" preserveAspectRatio="none">
          <defs>
            <clipPath id={floodClipId}>
              <path className="flood-clip" />
            </clipPath>
          </defs>
          <path className="flood-fill" clipPath={`url(#${floodClipId})`} />
        </svg>
      </div>

      <div className="eyebrow rv">Approach</div>
      <h2 className="section-title journey-title rv">
        Ideate to scale,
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
