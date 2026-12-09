import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Tilted Grid Hero — JSX port of the 21st.dev component by ruixen.ui, with
 * real video playback inside the curved tiles.
 *
 * Tiles ride round the inside of a cylinder: each column is one linear CSS
 * keyframe that turns it from −sweep° to +sweep°, so a tile curves in from one
 * edge, faces the viewer flat at the centre and curves away at the other.
 * Each tile is cut into vertical slices, every slice turned to its own angle on
 * the cylinder, which is what makes a flat image read as curved.
 *
 * Videos: each video file is decoded once by a single off-screen <video>; every
 * frame its picture is copied, slice by slice, into small canvases inside the
 * tile, so it bends with the curve exactly like an image. Only videos on (or
 * about to enter) the visible arc are loaded and played — nearest the centre
 * first — everything else is paused. The poster frame shows until the first
 * video frame is ready and stays if the video fails.
 *
 * The container must have a definite height (cqh units are measured from it).
 */

const PERSPECTIVE = 1.6;
const MAX_TILE_WIDTH_PCT = 55;
// Start loading a video this many degrees before its tile enters the arc.
const PREPARE_AHEAD_DEG = 30;
// Redraw video canvases at most this often (ms) — 30 fps is plenty here.
const DRAW_INTERVAL_MS = 33;

function arc(curve) {
  return (PERSPECTIVE - 1 + Math.cos(curve)) / (2 * PERSPECTIVE * Math.sin(curve));
}

const round = (n) => +n.toFixed(4);
const deg = (rad) => (rad * 180) / Math.PI;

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

/** "30% 50%" → [0.3, 0.5] (object-position as fractions). */
function parsePosition(position = '50% 50%') {
  const [x = '50%', y = '50%'] = position.split(/\s+/);
  return [parseFloat(x) / 100 || 0, parseFloat(y) / 100 || 0];
}

const isVideo = (item) => item?.type === 'video';
const stillOf = (item) => (isVideo(item) ? item.poster : item?.src);

/** One shared, off-screen <video> per source file. */
function createVideo(item) {
  const video = document.createElement('video');
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('muted', '');
  video.preload = 'metadata';
  video.loop = !item.startAt;
  video.src = item.src;
  const entry = { video, item, failed: false, ready: false, wantPlay: false, retryAt: 0 };
  video.addEventListener('loadedmetadata', () => {
    if (item.startAt && video.currentTime < item.startAt) video.currentTime = item.startAt;
  });
  video.addEventListener('loadeddata', () => {
    entry.ready = true;
  });
  // Loop back to `startAt` (skips the recordings' page-loading frames).
  video.addEventListener('ended', () => {
    video.currentTime = item.startAt || 0;
    if (entry.wantPlay) video.play()?.catch(() => {});
  });
  video.addEventListener('error', () => {
    entry.failed = true;
  });
  return entry;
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
  maxPlaying = 3,
  className = '',
  children,
}) {
  const rootRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const orbit = `tgh-o-${id}`;
  const curveRad = (Math.min(85, Math.max(5, curve)) * Math.PI) / 180;
  const [geo, setGeo] = useState(null);
  const [visible, setVisible] = useState(true);
  // Current item per column (columns swap items as they wrap round).
  const columnItems = useRef([]);
  const columnsFor = useRef(null);
  // One shared off-screen <video> per source, kept across scroll in/out.
  const poolRef = useRef(new Map());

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

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Warm the cache with every still (images and video posters).
  useEffect(() => {
    images.forEach((item) => {
      const src = stillOf(item);
      if (!src) return;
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

  const initial = useMemo(
    () => Array.from({ length: columns }, (_, x) => images[(columns - 1 - x) % count]),
    [columns, images, count]
  );
  if (columnsFor.current !== initial) {
    columnsFor.current = initial;
    columnItems.current = initial.slice();
  }

  // When a column wraps round, give it the next item in the sequence.
  const onIteration = (x) => (event) => {
    const lap = Math.round(event.elapsedTime / duration);
    const item = images[(lap * columns + (columns - 1 - x)) % count];
    if (!item) return;
    columnItems.current[x] = item;
    const tile = event.currentTarget;
    tile.dataset.video = isVideo(item) ? 'true' : 'false';
    tile.querySelectorAll('img').forEach((img, i) => {
      img.src = stillOf(item);
      img.alt = i === 0 ? item.alt ?? '' : '';
      img.style.objectPosition = item.position ?? '50% 50%';
    });
    tile.querySelectorAll('canvas').forEach((canvas) => {
      canvas.dataset.shown = 'false';
    });
  };

  // ---- Video layer -------------------------------------------------------
  useEffect(() => {
    const root = rootRef.current;
    const pool = poolRef.current; // src -> entry
    const pauseAll = () => pool.forEach((entry) => {
      entry.wantPlay = false;
      entry.video.pause();
    });
    if (!root || !geo || reducedMotion || !visible || !images.some(isVideo)) {
      pauseAll();
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let rafId = 0;
    let lastDraw = 0;

    const getEntry = (item) => {
      let entry = pool.get(item.src);
      if (!entry) {
        entry = createVideo(item);
        pool.set(item.src, entry);
      }
      return entry;
    };

    const tiles = () => [...root.querySelectorAll('.tgh-tile')];

    const angleOf = (tile) => {
      const anim = tile.getAnimations?.()[0];
      const progress = anim?.effect?.getComputedTiming?.().progress;
      return typeof progress === 'number' ? -sweep + 2 * sweep * progress : null;
    };

    const drawTile = (tile, entry) => {
      const { video, item } = entry;
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (!vw || !vh || video.readyState < 2) return;
      const canvases = tile.querySelectorAll('canvas');
      const first = canvases[0]?.parentElement;
      if (!first) return;
      const tileH = first.offsetHeight;
      const tileW = tileH * aspectRatio;
      const scale = Math.max(tileW / vw, tileH / vh);
      const [px, py] = parsePosition(item.position);
      const offsetX = (tileW - vw * scale) * px;
      const offsetY = (tileH - vh * scale) * py;
      const step = tileW / canvases.length;
      canvases.forEach((canvas, s) => {
        const cssW = canvas.parentElement.offsetWidth;
        const w = Math.max(1, Math.ceil(cssW * dpr));
        const h = Math.max(1, Math.ceil(tileH * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        const sx = (s * step - offsetX) / scale;
        const sy = -offsetY / scale;
        canvas.getContext('2d').drawImage(video, sx, sy, cssW / scale, tileH / scale, 0, 0, w, h);
        if (canvas.dataset.shown !== 'true') canvas.dataset.shown = 'true';
      });
    };

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);

      // Which video tiles are on the arc (and how far from the centre)?
      const want = new Map(); // src -> { entry, best |angle| }
      const onArc = [];
      tiles().forEach((tile, x) => {
        const item = columnItems.current[x];
        if (!isVideo(item)) return;
        const angle = angleOf(tile);
        if (angle === null) return;
        const entry = getEntry(item);
        const visibleOnArc = Math.abs(angle) <= limit;
        const approaching = angle < -limit && angle > -limit - PREPARE_AHEAD_DEG;
        if (visibleOnArc || approaching) {
          const prev = want.get(item.src);
          const dist = visibleOnArc ? Math.abs(angle) : limit + (-limit - angle);
          if (!prev || dist < prev.dist) want.set(item.src, { entry, dist, visibleOnArc });
        }
        if (visibleOnArc) onArc.push({ tile, entry });
      });

      // Play the visible videos nearest the centre (up to maxPlaying); load
      // the ones about to enter; pause everything else.
      const ranked = [...want.values()].filter((w) => w.visibleOnArc).sort((a, b) => a.dist - b.dist);
      const playing = new Set(ranked.slice(0, maxPlaying).map((w) => w.entry));
      pool.forEach((entry) => {
        const wanted = want.get(entry.item.src);
        if (wanted && entry.video.preload !== 'auto') entry.video.preload = 'auto';
        const shouldPlay = playing.has(entry) && !entry.failed;
        entry.wantPlay = shouldPlay;
        if (shouldPlay && entry.video.paused && now >= entry.retryAt) {
          // If the browser refuses autoplay (e.g. power-saving modes), keep the
          // poster and try again later instead of on every frame.
          entry.retryAt = now + 2500;
          entry.video
            .play()
            ?.then(() => {
              entry.retryAt = 0;
            })
            .catch(() => {});
        }
        else if (!shouldPlay && !entry.video.paused) entry.video.pause();
      });

      if (now - lastDraw < DRAW_INTERVAL_MS) return;
      lastDraw = now;
      onArc.forEach(({ tile, entry }) => {
        if (!entry.failed && entry.ready) drawTile(tile, entry);
      });
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      pauseAll();
    };
  }, [geo, visible, reducedMotion, images, sweep, limit, aspectRatio, maxPlaying]);

  // Release the video decoders when the gallery unmounts.
  useEffect(() => {
    const pool = poolRef.current;
    return () => {
      pool.forEach(({ video }) => {
        video.pause();
        video.removeAttribute('src');
        video.load();
      });
      pool.clear();
    };
  }, []);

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
            data-video={isVideo(item) ? 'true' : 'false'}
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
                    src={stillOf(item)}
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
                {/* Video frames are painted here (1×1 until a video needs it). */}
                <canvas className="tgh-video" width="1" height="1" data-shown="false" />
              </div>
            ))}
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}
