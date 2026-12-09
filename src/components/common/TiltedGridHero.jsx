import { useEffect, useId, useMemo, useRef, useState } from 'react';

/**
 * Tilted Grid Hero — JSX port of the 21st.dev component by ruixen.ui.
 *
 * Tiles ride round the inside of a cylinder: each column is one linear CSS
 * keyframe that turns it from −sweep° to +sweep°, so a tile curves in from one
 * edge, faces the viewer flat at the centre and curves away at the other.
 * Each tile is cut into vertical slices, every slice turned to its own angle on
 * the cylinder, which is what makes a flat image read as curved. No JS loop
 * drives the motion; JS only measures the box (ResizeObserver) and swaps in the
 * next image when a column wraps round (directly on the <img>s, no re-render).
 *
 * Changes from the original: plain JSX/CSS instead of TS/Tailwind, configurable
 * slice count (fewer on phones), square-edged tiles with per-image
 * object-position, pausing while off-screen, and imperative image swaps.
 * The container must have a definite height (cqh units are measured from it).
 */

const PERSPECTIVE = 1.6;
const MAX_TILE_WIDTH_PCT = 55;

/** Cylinder radius as a fraction of container width for a given edge curve. */
function arc(curve) {
  return (PERSPECTIVE - 1 + Math.cos(curve)) / (2 * PERSPECTIVE * Math.sin(curve));
}

const round = (n) => +n.toFixed(4);
const deg = (rad) => (rad * 180) / Math.PI;

/** Column count, sweep and degrees-per-unit for a container size. */
function measure(width, height, tileHeight, aspectRatio, gap, curve) {
  const tile = Math.min((tileHeight / 100) * height, ((MAX_TILE_WIDTH_PCT / 100) * width) / aspectRatio);
  const radius = width * arc(curve);
  if (!(tile > 0) || !(radius > 0)) return { columns: 2, sweep: 0, unit: 0, limit: 0 };
  const unit = deg(tile / radius);
  const step = (aspectRatio + gap / 100) * unit;
  const limit = deg(curve) + (aspectRatio * unit) / 2;
  const columns = Math.min(60, Math.max(2, Math.ceil((2 * limit) / step)));
  const sweep = round((columns * step) / 2);
  return { columns, sweep, unit: round(unit), limit: round(Math.min(sweep, limit)) };
}

export default function TiltedGridHero({
  images,
  speed = 4,
  tileHeight = 26,
  aspectRatio = 16 / 9,
  gap = 6,
  axis = 56,
  curve = 80,
  fade = 12,
  slices = 16,
  className = '',
  children,
}) {
  const rootRef = useRef(null);
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const orbit = `tgh-o-${id}`;
  const curveRad = (Math.min(85, Math.max(5, curve)) * Math.PI) / 180;
  const [geo, setGeo] = useState(null);
  const [visible, setVisible] = useState(true);

  // Measure the box; only re-render when the layout actually changes.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const next = measure(width, height, tileHeight, aspectRatio, gap, curveRad);
      setGeo((prev) =>
        prev && prev.columns === next.columns && prev.sweep === next.sweep && prev.unit === next.unit ? prev : next
      );
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [tileHeight, aspectRatio, gap, curveRad]);

  // Pause the CSS animations while the gallery is off-screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Warm the cache so no tile ever flashes empty.
  useEffect(() => {
    images.forEach(({ src }) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, [images]);

  const { columns, sweep, unit, limit } = geo ?? measure(1200, 560, tileHeight, aspectRatio, gap, curveRad);

  const u = (n) => `calc(${round(n)} * min(${tileHeight}cqh, ${round(MAX_TILE_WIDTH_PCT / aspectRatio)}cqw))`;
  const radius = 100 * arc(curveRad);
  const r = `${+radius.toFixed(3)}cqw`;
  const turn = (angle) => `translateZ(${r}) rotateY(${round(angle)}deg) translateZ(-${r})`;
  const hiddenPct = round(((sweep - limit) / (2 * sweep || 1)) * 100);
  const keyframes =
    `@keyframes ${orbit}{from{transform:${turn(-sweep)}}to{transform:${turn(sweep)}}` +
    `0%,${hiddenPct}%,${100 - hiddenPct}%,100%{visibility:hidden}` +
    `${hiddenPct + 0.001}%,${100 - hiddenPct - 0.001}%{visibility:visible}}`;
  const sliceW = aspectRatio / slices;
  const duration = columns * speed;
  const mask = `linear-gradient(90deg, transparent, #000 ${fade}%, #000 ${100 - fade}%, transparent)`;
  const count = Math.max(images.length, 1);

  // Initial image per column (the original's order: right-most column first).
  const initial = useMemo(
    () => Array.from({ length: columns }, (_, x) => images[(columns - 1 - x) % count]),
    [columns, images, count]
  );

  // When a column wraps round, give it the next image in the sequence.
  const onIteration = (x) => (event) => {
    const lap = Math.round(event.elapsedTime / duration);
    const item = images[(lap * columns + (columns - 1 - x)) % count];
    if (!item) return;
    event.currentTarget.querySelectorAll('img').forEach((img, i) => {
      img.src = item.src;
      img.alt = i === 0 ? item.alt ?? '' : '';
      img.style.objectPosition = item.position ?? '50% 50%';
    });
  };

  return (
    <div ref={rootRef} className={`tgh ${className}`} style={{ containerType: 'size' }}>
      <style>{keyframes}</style>
      <div
        className="tgh-stage"
        aria-hidden="true"
        style={{
          opacity: geo ? 1 : 0,
          perspective: `${+(radius * PERSPECTIVE).toFixed(3)}cqw`,
          perspectiveOrigin: `50% ${axis}%`,
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      >
        {initial.map((item, x) => (
          <div
            key={`${columns}-${x}`}
            className="tgh-tile"
            data-paused={visible ? undefined : 'true'}
            style={{
              left: `calc(50% - ${u(aspectRatio / 2)})`,
              top: `calc(${axis}% - ${u(0.5)})`,
              width: u(aspectRatio),
              height: u(1),
              // Applied by `.tgh-tile { animation: var(--tgh-anim) }` so the
              // stylesheet can pause it (off-screen, reduced motion).
              '--tgh-anim': `${orbit} ${duration}s linear ${-x * speed}s infinite`,
            }}
            onAnimationIteration={onIteration(x)}
          >
            {Array.from({ length: slices }, (_, s) => (
              <div
                key={s}
                className="tgh-slice"
                style={{
                  left: u((aspectRatio - sliceW) / 2),
                  width: s === slices - 1 ? u(sliceW) : `calc(${u(sliceW)} + 1px)`,
                  height: u(1),
                  transform: turn((aspectRatio / 2 - (s + 0.5) * sliceW) * unit),
                }}
              >
                {item ? (
                  <img
                    src={item.src}
                    alt={s === 0 ? item.alt ?? '' : ''}
                    draggable={false}
                    decoding="async"
                    style={{
                      left: u(-s * sliceW),
                      width: u(aspectRatio),
                      height: u(1),
                      objectPosition: item.position ?? '50% 50%',
                    }}
                  />
                ) : null}
              </div>
            ))}
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}
