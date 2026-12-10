import { useEffect, useRef, useState } from 'react';
import { CREATIVES, MEDIA_SLOTS, UGC_VIDEOS } from '../../data/media';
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

const VIDEO_SLOTS = MEDIA_SLOTS.filter((slot) => slot.type === 'video');

// UGC rotation timing.
const SWITCH_MS = 5000; // each video stays up this long
const FADE_MS = 700; // cross-fade duration (matches .ugc-layer transition)
const PREPARE_MS = 1500; // load the next video this long before the switch
const PREROLL_MS = 450; // start it playing (hidden) this long before the switch
const MAX_WAIT_MS = 2000; // if the next video isn't ready, wait at most this long

/**
 * Drives both UGC video frames from one timer. Each frame has two stacked
 * <video> layers (four in total, never eight): the visible one plays while the
 * hidden one loads the frame's next video, starts it just before the switch so
 * its first frame is already decoded, then fades it in on top — no black
 * flash. Frames switch together every 5 s, so with the left running 1→4 and
 * the right 4→1 they never show the same video. A video resumes where it left
 * off when it comes back. Everything is done on the DOM directly (React only
 * re-renders if autoplay is refused, to show a play button); it pauses off
 * screen and stays still, with a play button, under reduced motion.
 */
function useUgcRotation(frames, videos, active, reducedMotion) {
  const stacksRef = useRef([]);
  const stateRef = useRef(null);
  const [blocked, setBlocked] = useState(false);

  // One-time state: step, visible layer per frame, resume points.
  if (!stateRef.current) {
    stateRef.current = { step: 0, visible: frames.map(() => 0), lastPos: new Map(), started: false };
  }

  useEffect(() => {
    const st = stateRef.current;
    const stacks = stacksRef.current;
    const layersOf = (f) => [...(stacks[f]?.querySelectorAll('video') ?? [])];
    if (!stacks.length || frames.some((_, f) => layersOf(f).length < 2)) return undefined;

    const small = window.matchMedia('(max-width: 1023px)').matches;
    const timers = new Set();
    const later = (fn, ms) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };
    const assetAt = (f, step) => frames[f].sequence[step % frames[f].sequence.length];

    // Where to resume an asset: live position if another frame is showing it.
    const positionFor = (asset, lead) => {
      for (let f = 0; f < frames.length; f += 1) {
        const v = layersOf(f)[st.visible[f]];
        if (v && Number(v.dataset.asset) === asset && !v.paused) return v.currentTime + lead / 1000;
      }
      return st.lastPos.get(asset) || 0;
    };

    const load = (layer, asset, lead) => {
      layer.muted = true;
      if (Number(layer.dataset.asset) === asset && layer.getAttribute('src')) return;
      const item = videos[asset];
      layer.dataset.asset = String(asset);
      layer.poster = item.poster;
      layer.preload = 'auto';
      const at = positionFor(asset, lead);
      const seek = () => {
        if (at > 0 && Number.isFinite(layer.duration)) layer.currentTime = at % layer.duration;
      };
      layer.addEventListener('loadedmetadata', seek, { once: true });
      layer.src = (small && item.srcSmall) || item.src;
    };

    const play = (layer) => {
      const attempt = layer.play();
      attempt?.catch?.((err) => {
        if (err?.name === 'NotAllowedError') setBlocked(true);
      });
    };

    const save = (layer) => {
      if (layer.getAttribute('src')) st.lastPos.set(Number(layer.dataset.asset), layer.currentTime);
    };

    if (!active || reducedMotion) {
      frames.forEach((_, f) =>
        layersOf(f).forEach((v) => {
          if (!v.paused) {
            save(v);
            v.pause();
          }
        })
      );
      if (reducedMotion) setBlocked(true);
      return undefined;
    }

    // First activation: the visible layers get their videos.
    if (!st.started) {
      st.started = true;
      frames.forEach((_, f) => load(layersOf(f)[st.visible[f]], assetAt(f, st.step), 0));
    }

    const cycle = () => {
      const next = st.step + 1;
      later(() => {
        frames.forEach((_, f) => load(layersOf(f)[1 - st.visible[f]], assetAt(f, next), PREPARE_MS));
      }, SWITCH_MS - PREPARE_MS);
      later(() => {
        frames.forEach((_, f) => play(layersOf(f)[1 - st.visible[f]]));
      }, SWITCH_MS - PREROLL_MS);

      const doSwitch = (waited) => {
        const incoming = frames.map((_, f) => layersOf(f)[1 - st.visible[f]]);
        if (waited < MAX_WAIT_MS && incoming.some((v) => v.readyState < 2)) {
          later(() => doSwitch(waited + 100), 100);
          return;
        }
        frames.forEach((_, f) => {
          const layers = layersOf(f);
          const outgoing = layers[st.visible[f]];
          const inLayer = layers[1 - st.visible[f]];
          inLayer.classList.add('is-top', 'is-on');
          outgoing.classList.remove('is-top');
          later(() => {
            outgoing.classList.remove('is-on');
            save(outgoing);
            outgoing.pause();
          }, FADE_MS);
          st.visible[f] = 1 - st.visible[f];
        });
        st.step = next;
        cycle();
      };
      later(() => doSwitch(0), SWITCH_MS);
    };

    frames.forEach((_, f) => play(layersOf(f)[st.visible[f]]));
    cycle();

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
      // Settle any half-finished switch, then pause everything.
      frames.forEach((_, f) => {
        layersOf(f).forEach((v, i) => {
          const on = i === st.visible[f];
          v.classList.toggle('is-on', on);
          v.classList.toggle('is-top', on);
          if (!v.paused) {
            save(v);
            v.pause();
          }
        });
      });
    };
  }, [active, reducedMotion, frames, videos]);

  const playNow = () => {
    const st = stateRef.current;
    stacksRef.current.forEach((stack, f) => {
      const v = stack?.querySelectorAll('video')[st.visible[f]];
      if (!v) return;
      if (!v.getAttribute('src')) {
        const item = videos[frames[f].sequence[st.step % frames[f].sequence.length]];
        v.src = item.src;
      }
      v.play()?.then(() => setBlocked(false)).catch(() => {});
    });
  };

  return { stacksRef, blocked, playNow };
}

/**
 * Four-position media showcase: Video → Creatives → Video → Creatives. The two
 * video positions rotate through the four UGC videos (left 1→4, right 4→1);
 * both galleries draw from the same creative bank but start half-way apart and
 * switch on staggered beats.
 */
export default function MediaShowcase() {
  const rootRef = useRef(null);
  const active = useNearViewport(rootRef);
  const reducedMotion = useReducedMotion();
  const { stacksRef, blocked, playNow } = useUgcRotation(VIDEO_SLOTS, UGC_VIDEOS, active, reducedMotion);

  let videoIndex = -1;
  return (
    <div ref={rootRef} className="studio-tiles media-showcase">
      {MEDIA_SLOTS.map((slot) => {
        if (slot.type === 'video') videoIndex += 1;
        const frame = videoIndex;
        return (
          <figure
            key={slot.id}
            className={`studio-tile media-tile is-${slot.type}`}
            data-parallax={slot.parallax}
          >
            {slot.type === 'video' ? (
              <>
                <div
                  className="ugc-stack"
                  ref={(el) => {
                    stacksRef.current[frame] = el;
                  }}
                >
                  <video
                    className="media-video ugc-layer is-on is-top"
                    poster={UGC_VIDEOS[slot.sequence[0]].poster}
                    muted
                    loop
                    playsInline
                    preload="none"
                    disablePictureInPicture
                    aria-hidden="true"
                  />
                  <video
                    className="media-video ugc-layer"
                    muted
                    loop
                    playsInline
                    preload="none"
                    disablePictureInPicture
                    aria-hidden="true"
                  />
                </div>
                {blocked ? (
                  <button type="button" className="media-play" onClick={playNow} aria-label="Play video">
                    <span aria-hidden="true" />
                  </button>
                ) : null}
              </>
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
        );
      })}
    </div>
  );
}
