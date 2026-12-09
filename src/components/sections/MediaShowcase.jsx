import { useEffect, useRef, useState } from 'react';
import {
  CREATIVES,
  CREATIVE_INTERVAL_MS,
  MEDIA_SLOTS,
  SHOWCASE_VIDEO,
} from '../../data/media';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/** True while `ref` is on (or near) screen. Updates only when that changes. */
function useNearViewport(ref, rootMargin = '200px 0px') {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return near;
}

/**
 * Muted, looping, inline video. The source is attached the first time the section
 * nears the viewport; playback pauses off-screen. If autoplay is blocked (or the
 * visitor prefers reduced motion) a play button is shown instead. `startAt` (0–1)
 * starts playback part-way through the clip.
 */
function ShowcaseVideo({ src, active, reducedMotion, startAt = 0 }) {
  const videoRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);

  useEffect(() => {
    if (active && !loaded) setLoaded(true);
  }, [active, loaded]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !loaded) return;
    if (!active || reducedMotion) {
      video.pause();
      if (reducedMotion) setNeedsTap(video.paused);
      return;
    }
    const attempt = video.play();
    if (attempt?.catch) {
      attempt.then(() => setNeedsTap(false)).catch(() => setNeedsTap(true));
    }
  }, [active, loaded, reducedMotion]);

  const handlePlay = () => {
    videoRef.current
      ?.play()
      .then(() => setNeedsTap(false))
      .catch(() => {});
  };

  return (
    <>
      <video
        ref={videoRef}
        className="media-video"
        src={loaded ? src : undefined}
        muted
        loop
        playsInline
        autoPlay={!reducedMotion}
        preload="none"
        disablePictureInPicture
        aria-label="Client UGC video"
        onPlay={() => setNeedsTap(false)}
        onLoadedMetadata={(event) => {
          // Offset the second copy so the two positions don't play in lockstep.
          const video = event.currentTarget;
          if (startAt && Number.isFinite(video.duration)) {
            video.currentTime = video.duration * startAt;
          }
        }}
      />
      {needsTap ? (
        <button type="button" className="media-play" onClick={handlePlay} aria-label="Play video">
          <span aria-hidden="true" />
        </button>
      ) : null}
    </>
  );
}

/**
 * Crossfading creative gallery. Two stacked layers: the hidden one loads and
 * decodes the next creative, then the layers swap opacity, so there is never a
 * loading flash. Cycles through every creative before repeating. Static under
 * reduced motion; paused while off-screen.
 */
function CreativeRotator({ images, offset = 0, phase = 0, active, reducedMotion }) {
  const count = images.length;
  const start = Math.floor(count * offset) % Math.max(count, 1);
  const layerRefs = [useRef(null), useRef(null)];
  const stateRef = useRef({ index: start, front: 0 });

  useEffect(() => {
    if (!active || reducedMotion || count < 2) return undefined;

    let cancelled = false;
    let intervalId = 0;

    const advance = () => {
      const state = stateRef.current;
      const nextIndex = (state.index + 1) % count;
      const back = layerRefs[1 - state.front].current;
      const front = layerRefs[state.front].current;
      if (!back || !front) return;

      const next = images[nextIndex];
      back.src = next.src;
      back.alt = next.alt;
      const show = () => {
        if (cancelled) return;
        back.classList.add('is-front');
        back.removeAttribute('aria-hidden');
        front.classList.remove('is-front');
        front.setAttribute('aria-hidden', 'true');
        state.index = nextIndex;
        state.front = 1 - state.front;
        // warm the cache for the one after
        const upcoming = new Image();
        upcoming.src = images[(nextIndex + 1) % count].src;
      };
      (back.decode ? back.decode() : Promise.resolve()).then(show, show);
    };

    const timeoutId = window.setTimeout(() => {
      advance();
      intervalId = window.setInterval(advance, CREATIVE_INTERVAL_MS);
    }, CREATIVE_INTERVAL_MS + phase);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
    // layerRefs are stable refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, reducedMotion, count, images, phase]);

  if (!count) return null;
  const first = images[start];
  const second = images[(start + 1) % count];

  return (
    <>
      <img
        ref={layerRefs[0]}
        className="media-creative is-front"
        src={first.src}
        alt={first.alt}
        width="840"
        height="840"
        decoding="async"
        draggable="false"
      />
      <img
        ref={layerRefs[1]}
        className="media-creative"
        src={second.src}
        alt={second.alt}
        aria-hidden="true"
        width="840"
        height="840"
        decoding="async"
        loading="lazy"
        draggable="false"
      />
    </>
  );
}

/**
 * Four-position media showcase: Video → Creatives → Video → Creatives. Both video
 * positions use the same supplied file; both galleries draw from the same creative
 * bank but start half-way apart and switch on staggered beats.
 */
export default function MediaShowcase() {
  const rootRef = useRef(null);
  const active = useNearViewport(rootRef);
  const reducedMotion = useReducedMotion();

  return (
    <div ref={rootRef} className="studio-tiles media-showcase">
      {MEDIA_SLOTS.map((slot) => (
        <figure
          key={slot.id}
          className={`studio-tile media-tile is-${slot.type}`}
          data-parallax={slot.parallax}
        >
          {slot.type === 'video' ? (
            <ShowcaseVideo
              src={SHOWCASE_VIDEO}
              active={active}
              reducedMotion={reducedMotion}
              startAt={slot.startAt}
            />
          ) : (
            <CreativeRotator
              images={CREATIVES}
              offset={slot.offset}
              phase={slot.phase}
              active={active}
              reducedMotion={reducedMotion}
            />
          )}
          <figcaption className="sr-only">{slot.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}
