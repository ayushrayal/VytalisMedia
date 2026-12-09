import { useEffect, useRef, useState } from 'react';
import { HERO_CREATIVE_BANK, HERO_CREATIVE_INTERVAL_MS, HERO_MEDIA } from '../../data/heroMedia';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import CreativeRotator from '../common/CreativeRotator';

const COUNT = HERO_MEDIA.length;

// Average auto-advance speed: one item every ~2.9 s.
const ITEMS_PER_SEC = 1 / 2.9;
// 0 = constant speed, 1 = full stop at centre. 0.8 keeps the motion continuous
// while letting each item linger as the main focus.
const DWELL = 0.8;
const RESUME_AFTER_MS = 1800;
const SETTLE_SEC = 0.75;
const DRAG_THRESHOLD_PX = 6;

// Distance from centre (in items) at which a card is still loaded / playing.
const PLAY_RANGE = 1.6;
const LOAD_RANGE = 2.2;

const smoothstep = (t) => t * t * (3 - 2 * t);
const easeOutCubic = (t) => 1 - (1 - t) ** 3;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/** Auto-play position: always moving forward, slower near each centred item. */
const warp = (u) => {
  const base = Math.floor(u);
  const f = u - base;
  return base + f - (DWELL * Math.sin(2 * Math.PI * f)) / (2 * Math.PI);
};

/** Signed distance of item `index` from the centre, wrapped to [-COUNT/2, COUNT/2). */
const offsetOf = (index, pos) => {
  let d = (((index - pos) % COUNT) + COUNT) % COUNT;
  if (d >= COUNT / 2) d -= COUNT;
  return d;
};

/**
 * Square video (fills its card, never stretched). Shows its poster frame until
 * it plays, loads when its card first comes into view and plays only while it
 * is at or next to the centre. Starts — and loops back to — `startAt`, which
 * skips the page-loading frames at the start of the recordings.
 */
function HeroVideo({ src, poster, startAt = 0, position, label, load, play, reducedMotion, focusable }) {
  const videoRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);

  useEffect(() => {
    if (load && !loaded) setLoaded(true);
  }, [load, loaded]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !loaded) return;
    if (!play || reducedMotion) {
      video.pause();
      setNeedsTap(Boolean(reducedMotion && play && video.paused));
      return;
    }
    video
      .play()
      ?.then(() => setNeedsTap(false))
      .catch(() => setNeedsTap(true));
  }, [play, loaded, reducedMotion]);

  return (
    <>
      <video
        ref={videoRef}
        className="hero-card-media"
        src={loaded ? src : undefined}
        poster={poster}
        style={position ? { objectPosition: position } : undefined}
        aria-label={label}
        muted
        playsInline
        preload="none"
        disablePictureInPicture
        onLoadedMetadata={(e) => {
          if (startAt && e.currentTarget.currentTime < startAt) e.currentTarget.currentTime = startAt;
        }}
        onEnded={(e) => {
          const video = e.currentTarget;
          video.currentTime = startAt;
          video.play()?.catch(() => {});
        }}
        onPlay={() => setNeedsTap(false)}
      />
      {needsTap ? (
        <button
          type="button"
          className="media-play"
          aria-label="Play video"
          tabIndex={focusable ? 0 : -1}
          onClick={() =>
            videoRef.current
              ?.play()
              .then(() => setNeedsTap(false))
              .catch(() => {})
          }
        >
          <span aria-hidden="true" />
        </button>
      ) : null}
    </>
  );
}

/**
 * Hero 3D carousel. Square cards of real client work travel continuously from
 * right to left on a shallow curve: the centred card is the largest and fully
 * lit, side cards shrink, turn inwards and dim as they move away.
 *
 * - Auto-plays slowly, easing down as each card reaches the centre.
 * - Mouse: hover pauses (the nearest card settles in the centre), drag to scrub.
 * - Touch: horizontal swipe scrubs; vertical swipes scroll the page as normal
 *   (touch-action: pan-y), so the page is never trapped.
 * - Keyboard: ←/→ when the carousel has focus. Click a side card to bring it in.
 * - Paused off-screen; static (manual only) under reduced motion.
 *
 * All motion is transform/opacity only, written once per animation frame.
 */
export default function HeroShowcase() {
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const reducedMotion = useReducedMotion();
  const [inView, setInView] = useState(false);
  const [near, setNear] = useState({ load: [], play: [], center: 0 });

  // Only animate while the carousel is on screen.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.05,
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Motion engine: shared state lives in a ref so it survives effect restarts.
  const motionRef = useRef({ pos: 0, u: 0, settle: null, resumeAt: 0 });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const m = motionRef.current;
    const cards = cardRefs.current;

    let rafId = 0;
    let last = 0;
    let hovering = false;
    let drag = null;
    let nearKey = '';
    const geo = { card: 0, spacing: 0 };

    // Cards run edge to edge: the stage clips them at the viewport, so only the
    // wrap-around point (far off-screen) needs fading.
    const FADE_FROM = 2.7;
    const FADE_TO = 3.3;

    const measure = () => {
      const width = stage.clientWidth;
      geo.card = cards[0]?.offsetWidth || 1;
      geo.spacing = geo.card * (width / geo.card < 2.6 ? 0.82 : 0.9);
    };

    const render = () => {
      const { spacing } = geo;
      const load = [];
      const play = [];
      let center = 0;
      let best = Infinity;
      for (let i = 0; i < COUNT; i += 1) {
        const card = cards[i];
        if (!card) continue;
        const d = offsetOf(i, m.pos);
        const a = Math.abs(d);
        const s = Math.sign(d);
        const near1 = smoothstep(Math.min(a, 1));
        const beyond = clamp(a - 1, 0, 2);

        const x = s * spacing * (a <= 1 ? a : 1 + beyond * 0.8);
        const scale = a <= 1 ? 1 - 0.3 * near1 : 0.7 - 0.12 * beyond;
        const rotate = -s * (16 * near1 + 6 * Math.min(beyond, 1));
        const z = -90 * Math.min(a, 3);
        const opacity = a <= FADE_FROM ? 1 : clamp(1 - (a - FADE_FROM) / (FADE_TO - FADE_FROM), 0, 1);

        card.style.transform = `translate3d(${x.toFixed(2)}px,0,${z.toFixed(1)}px) rotateY(${rotate.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(100 - Math.round(a * 10));
        card.style.visibility = opacity <= 0.001 ? 'hidden' : 'visible';
        card.style.setProperty('--veil', (0.5 * smoothstep(Math.min(a / 2.5, 1))).toFixed(3));

        if (a < LOAD_RANGE) load.push(i);
        if (a < PLAY_RANGE) play.push(i);
        if (a < best) {
          best = a;
          center = i;
        }
      }
      const key = `${load.join(',')}|${play.join(',')}|${center}`;
      if (key !== nearKey) {
        nearKey = key;
        setNear({ load, play, center });
      }
    };

    const settleTo = (target, duration = SETTLE_SEC) => {
      m.settle = {
        from: m.pos,
        to: target,
        t0: performance.now(),
        dur: reducedMotion ? 0.001 : duration,
      };
    };

    const pauseAuto = (ms = RESUME_AFTER_MS) => {
      m.resumeAt = Math.max(m.resumeAt, performance.now() + ms);
    };

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;

      if (drag?.active) {
        // position is driven by the pointer
      } else if (m.settle) {
        const { from, to, t0, dur } = m.settle;
        const t = clamp((now - t0) / 1000 / dur, 0, 1);
        m.pos = from + (to - from) * easeOutCubic(t);
        if (t >= 1) {
          m.pos = to;
          m.u = to;
          m.settle = null;
        }
      } else if (!reducedMotion && !hovering && !drag && now >= m.resumeAt) {
        m.u += ITEMS_PER_SEC * dt;
        if (m.u >= COUNT) m.u -= COUNT;
        m.pos = warp(m.u);
      }
      render();
    };

    // ---- pointer: hover pause, drag/swipe to scrub, click to focus a card ----
    const onEnter = (e) => {
      if (e.pointerType !== 'mouse') return;
      hovering = true;
      if (!m.settle && !reducedMotion) {
        const frac = m.pos - Math.floor(m.pos);
        settleTo(frac < 0.2 ? Math.floor(m.pos) : Math.ceil(m.pos));
      }
    };
    const onLeave = (e) => {
      if (e.pointerType !== 'mouse') return;
      hovering = false;
      pauseAuto(600);
    };
    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = {
        id: e.pointerId,
        x: e.clientX,
        startPos: m.pos,
        active: false,
        samples: [{ x: e.clientX, t: performance.now() }],
        cardIndex: Number(e.target.closest('.hero-card')?.dataset.index ?? -1),
      };
    };
    const onMove = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.active) {
        if (Math.abs(dx) < DRAG_THRESHOLD_PX) return;
        drag.active = true;
        m.settle = null;
        drag.startPos = m.pos;
        drag.x = e.clientX;
        stage.classList.add('is-dragging');
        try {
          stage.setPointerCapture(e.pointerId);
        } catch {
          /* pointer already released */
        }
        return;
      }
      m.pos = drag.startPos - (e.clientX - drag.x) / geo.spacing;
      const now = performance.now();
      drag.samples.push({ x: e.clientX, t: now });
      if (drag.samples.length > 6) drag.samples.shift();
    };
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasDrag = drag.active;
      const { samples, cardIndex } = drag;
      drag = null;
      stage.classList.remove('is-dragging');
      if (wasDrag) {
        const first = samples[0];
        const lastSample = samples[samples.length - 1];
        const dt = Math.max((lastSample.t - first.t) / 1000, 0.016);
        const velocity = -(lastSample.x - first.x) / dt / geo.spacing; // items per second
        settleTo(Math.round(m.pos + clamp(velocity * 0.28, -2, 2)));
        pauseAuto();
      } else if (cardIndex >= 0 && e.type === 'pointerup') {
        const d = offsetOf(cardIndex, m.pos);
        if (Math.abs(d) > 0.5) {
          settleTo(Math.round(m.pos + d));
          pauseAuto(2600);
        }
      }
    };
    const onCancel = (e) => {
      // e.g. the browser took over a vertical swipe: snap back to a clean position
      if (!drag || e.pointerId !== drag.id) return;
      const wasDrag = drag.active;
      drag = null;
      stage.classList.remove('is-dragging');
      if (wasDrag) settleTo(Math.round(m.pos));
    };
    const onKey = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const base = m.settle ? m.settle.to : Math.round(m.pos);
      settleTo(base + (e.key === 'ArrowRight' ? 1 : -1), 0.6);
      pauseAuto(3000);
    };

    measure();
    render();
    const resize = new ResizeObserver(() => {
      measure();
      render();
    });
    resize.observe(stage);

    stage.addEventListener('pointerenter', onEnter);
    stage.addEventListener('pointerleave', onLeave);
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('keydown', onKey);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);

    if (inView) rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resize.disconnect();
      stage.classList.remove('is-dragging');
      stage.removeEventListener('pointerenter', onEnter);
      stage.removeEventListener('pointerleave', onLeave);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('keydown', onKey);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      // Never leave the carousel stuck between two cards.
      let target = null;
      if (m.settle) target = m.settle.to;
      else if (drag?.active) target = Math.round(m.pos);
      if (target !== null) {
        m.pos = target;
        m.u = target;
        m.settle = null;
      }
    };
  }, [inView, reducedMotion]);

  return (
    <div
      ref={stageRef}
      className="hero-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Client work: website recordings, UGC video and ad creatives. Use the left and right arrow keys to browse."
      tabIndex={0}
    >
      {HERO_MEDIA.map((item, index) => {
        const isCenter = near.center === index;
        return (
          <figure
            key={item.id}
            ref={(el) => {
              cardRefs.current[index] = el;
            }}
            className={`hero-card is-${item.type}`}
            data-index={index}
            aria-hidden={isCenter ? undefined : 'true'}
          >
            <div className="hero-card-inner">
              {item.type === 'video' ? (
                <HeroVideo
                  src={item.src}
                  poster={item.poster}
                  startAt={item.startAt}
                  position={item.position}
                  label={item.alt}
                  load={inView && near.load.includes(index)}
                  play={inView && near.play.includes(index)}
                  reducedMotion={reducedMotion}
                  focusable={isCenter}
                />
              ) : (
                <CreativeRotator
                  images={HERO_CREATIVE_BANK}
                  offset={item.offset}
                  phase={item.phase}
                  interval={HERO_CREATIVE_INTERVAL_MS}
                  active={inView && near.load.includes(index)}
                  reducedMotion={reducedMotion}
                />
              )}
              <span className="hero-card-veil" aria-hidden="true" />
            </div>
          </figure>
        );
      })}
    </div>
  );
}
