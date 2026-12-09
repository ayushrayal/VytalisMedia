import { useEffect, useRef, useState } from 'react';
import { CREATIVES, MEDIA_SLOTS, SHOWCASE_VIDEO } from '../../data/media';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import CreativeRotator from '../common/CreativeRotator';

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
function ShowcaseVideo({ src, poster, active, reducedMotion, startAt = 0 }) {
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
        poster={poster}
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
              poster={slot.poster}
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
