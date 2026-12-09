import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * VM monogram geometry, traced from the brand logo (assets/images/logo.png) in
 * a 0–100 unit square. The two polygons are the exact letter shapes; the paths
 * are their centrelines. A thick stroke is drawn along each centreline and
 * clipped to the polygons, so the finished frame is the logo itself.
 */
const VM_SHAPES = [
  '14.2,32.6 26.6,67.25 35.2,67.25 47.8,32.6 39.1,32.6 31,54.5 22.8,32.6',
  '49,35.9 44.7,47.7 52.1,67.25 60.8,67.25 69.05,45.5 77.1,67.25 85.8,67.25 73.2,32.6 64.5,32.6 56.3,54.8',
];
const VM_STROKES = [
  'M17.4 29.6 L30.96 66.64 L44.55 29.6',
  'M45.92 39.3 L56.43 66.78 L68.98 33.25 L82.55 70.25',
];

/** Draws the Vytalis Media VM monogram. Reusable outside the preloader. */
export function VmMonogram({ className, strokeRef, idPrefix = 'vm' }) {
  const clipId = `${idPrefix}-clip`;
  return (
    <svg className={className} viewBox="12 30 76 40" role="img" aria-label="Vytalis Media">
      <defs>
        <clipPath id={clipId}>
          {VM_SHAPES.map((points) => (
            <polygon key={points} points={points} />
          ))}
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`} fill="none" stroke="currentColor" strokeWidth="9.5" strokeMiterlimit="6">
        {VM_STROKES.map((d, i) => (
          <path
            key={d}
            ref={(el) => {
              if (strokeRef) strokeRef.current[i] = el;
            }}
            d={d}
            pathLength="1"
          />
        ))}
      </g>
    </svg>
  );
}

/**
 * Intro: the VM monogram draws itself on black (V first, then the second
 * stroke picks up before the V finishes), settles, then the overlay fades as
 * the logo expands — the homepage emerges underneath. The draw-to-reveal
 * timeline is 1.45 s and never waits on the network. Page scrolling is locked while it
 * runs and released afterwards. Skipped entirely under reduced motion.
 */
export default function Preloader({ onReady }) {
  const reducedMotion = useReducedMotion();
  const [done, setDone] = useState(false);
  const overlayRef = useRef(null);
  const logoRef = useRef(null);
  const strokesRef = useRef([]);

  useEffect(() => {
    if (reducedMotion) {
      setDone(true);
      onReady?.();
      return undefined;
    }

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    const release = () => {
      root.style.overflow = previousOverflow;
    };

    const [v, m] = strokesRef.current;
    const tl = gsap.timeline({
      paused: true,
      onComplete: () => {
        release();
        setDone(true);
      },
    });

    tl.set([v, m], { strokeDasharray: 1, strokeDashoffset: 1 })
      // autoRound off: the path length is normalised to 1, so GSAP's default
      // pixel rounding would snap the stroke from undrawn to drawn.
      .to(v, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut', autoRound: false }, 0)
      .to(m, { strokeDashoffset: 0, duration: 0.55, ease: 'power2.inOut', autoRound: false }, 0.26)
      // Finish: a gentle settle once the last stroke lands.
      .fromTo(logoRef.current, { scale: 1 }, { scale: 1.04, duration: 0.13, ease: 'power2.out' }, 0.8)
      .to(logoRef.current, { scale: 1, duration: 0.16, ease: 'power2.inOut' }, 0.93)
      .add(() => onReady?.(), 1)
      // Reveal: the logo opens up and the curtain fades into the homepage.
      .to(logoRef.current, { scale: 1.18, opacity: 0, duration: 0.4, ease: 'power2.in' }, 1.02)
      .to(overlayRef.current, { opacity: 0, duration: 0.42, ease: 'power2.inOut' }, 1.04);

    // The first paint of the page underneath can stall the main thread for a
    // few hundred ms; start drawing only once frames run smoothly (3 quick
    // frames in a row), so the whole draw is actually seen. Never waits > 0.9 s.
    const waitStart = performance.now();
    let last = waitStart;
    let smooth = 0;
    let rafId = requestAnimationFrame(function wait(now) {
      smooth = now - last < 34 ? smooth + 1 : 0;
      last = now;
      if (smooth >= 3 || now - waitStart > 900) tl.play();
      else rafId = requestAnimationFrame(wait);
    });

    return () => {
      cancelAnimationFrame(rafId);
      tl.kill();
      release();
    };
  }, [reducedMotion, onReady]);

  if (done || reducedMotion) return null;

  return (
    <div ref={overlayRef} className="preloader" aria-hidden="true" data-lenis-prevent>
      <div ref={logoRef} className="preloader-logo">
        <VmMonogram strokeRef={strokesRef} idPrefix="preloader-vm" />
      </div>
    </div>
  );
}
