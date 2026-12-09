import { useEffect, useRef } from 'react';
import { CREATIVE_INTERVAL_MS } from '../../data/media';

/**
 * Crossfading creative gallery. Two stacked layers: the hidden one loads and
 * decodes the next creative, then the layers swap opacity, so there is never a
 * loading flash. Cycles through every creative before repeating. Static under
 * reduced motion; paused while off-screen.
 */
export default function CreativeRotator({
  images,
  offset = 0,
  phase = 0,
  interval = CREATIVE_INTERVAL_MS,
  active,
  reducedMotion,
}) {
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
      intervalId = window.setInterval(advance, interval);
    }, interval + phase);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
    // layerRefs are stable refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, reducedMotion, count, images, phase, interval]);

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
