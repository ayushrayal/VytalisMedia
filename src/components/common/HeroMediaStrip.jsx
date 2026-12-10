import { useEffect, useMemo, useRef } from 'react';

// Time each row stays up before all positions change together.
const ROW_MS = 2600;
// Videos are only fetched once the page has loaded, the browser is idle and
// this much longer has passed, so they never compete with first paint.
const VIDEO_START_DELAY_MS = 800;

/** Phones, low-core / low-memory devices and data-saver play one video at a time. */
function detectLowPower() {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator || {};
  return Boolean(
    window.matchMedia?.('(pointer: coarse)').matches ||
      (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) ||
      (nav.deviceMemory && nav.deviceMemory <= 4) ||
      nav.connection?.saveData
  );
}

function Slide({ slide, row, small }) {
  const common = {
    className: `hero-slide${row === 0 ? ' is-active' : ''}`,
    'data-row': row,
    'aria-hidden': row === 0 ? undefined : 'true',
  };
  if (slide.type === 'video') {
    return (
      <video
        {...common}
        src={(small && slide.srcSmall) || slide.src}
        poster={slide.poster}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        aria-label={slide.alt}
      />
    );
  }
  return (
    <img
      {...common}
      src={slide.src}
      srcSet={`${slide.srcSmall} 400w, ${slide.src} 720w`}
      sizes="(max-width: 699px) 46vw, 24vw"
      width="720"
      height="720"
      alt={slide.alt}
      loading={row === 0 ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}

/**
 * Hero media strip: four brand positions on a gentle concave arc (a 2×2 grid
 * on phones). Every ~2.6 s all positions cross-fade to the next row together,
 * each cycling through its own brand's creatives.
 *
 * Rotation is a timer that toggles classes directly, so React never
 * re-renders. Videos play natively in their tile, only while their row is up
 * and the strip is on screen; they load one row ahead (preload="none" until
 * then). Paused while off screen or in a hidden tab; static (row 1, posters)
 * under reduced motion.
 */
export default function HeroMediaStrip({ brands, rows, active = true, className = '' }) {
  const rootRef = useRef(null);
  const lowPower = useMemo(detectLowPower, []);
  // Phones and tablets get the 360px videos (their tiles are ≤ ~230px wide).
  const small = useMemo(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tiles = [...root.querySelectorAll('.hero-strip-tile')];
    const slidesOf = (tile) => [...tile.querySelectorAll('.hero-slide')];
    const videos = [...root.querySelectorAll('video.hero-slide')];
    videos.forEach((v) => {
      v.muted = true; // property must be set for autoplay policies
    });

    let row = 0;
    let visible = true;
    let videosArmed = false;
    let timer = 0;
    let armTimer = 0;
    let idleHandle = 0;

    const videosInRow = (r) => tiles.map((tile) => slidesOf(tile)[r]).filter((el) => el?.tagName === 'VIDEO');

    const syncVideos = () => {
      const running = visible && !document.hidden && videosArmed && !reduced;
      const playing = running ? videosInRow(row).slice(0, lowPower ? 1 : 2) : [];
      videos.forEach((v) => {
        if (playing.includes(v)) {
          if (v.paused) v.play()?.catch(() => {}); // refused: the poster stays
        } else if (!v.paused) {
          v.pause();
        }
      });
      // Fetch the next row's videos ahead of time.
      if (running) {
        videosInRow((row + 1) % rows).forEach((v) => {
          if (v.preload === 'none') v.preload = lowPower ? 'metadata' : 'auto';
        });
      }
    };

    const show = (r) => {
      tiles.forEach((tile) => {
        slidesOf(tile).forEach((slide, i) => {
          const on = i === r;
          slide.classList.toggle('is-active', on);
          if (on) slide.removeAttribute('aria-hidden');
          else slide.setAttribute('aria-hidden', 'true');
        });
      });
      syncVideos();
    };

    const tick = () => {
      if (!visible || document.hidden) return;
      row = (row + 1) % rows;
      show(row);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        syncVideos();
      },
      { threshold: 0.15 }
    );
    observer.observe(root);
    const onVisibility = () => syncVideos();
    document.addEventListener('visibilitychange', onVisibility);

    // Arm the videos once loading has settled.
    const idle = window.requestIdleCallback || ((cb) => window.setTimeout(cb, 1));
    const cancelIdle = window.cancelIdleCallback || window.clearTimeout;
    const arm = () => {
      idleHandle = idle(
        () => {
          armTimer = window.setTimeout(() => {
            videosArmed = true;
            syncVideos();
          }, VIDEO_START_DELAY_MS);
        },
        { timeout: 2500 }
      );
    };
    if (document.readyState === 'complete') arm();
    else window.addEventListener('load', arm, { once: true });

    if (!reduced && rows > 1) timer = window.setInterval(tick, ROW_MS);

    return () => {
      window.clearInterval(timer);
      window.clearTimeout(armTimer);
      cancelIdle(idleHandle);
      window.removeEventListener('load', arm);
      document.removeEventListener('visibilitychange', onVisibility);
      observer.disconnect();
      videos.forEach((v) => v.pause());
    };
  }, [active, rows, lowPower]);

  return (
    <div ref={rootRef} className={`hero-strip ${className}`} role="group" aria-label="Client creatives">
      <div className="hero-strip-track">
        {brands.map((brand, i) => (
          <div key={brand.id} className="hero-strip-tile" style={{ '--i': i }}>
            {brand.slides.map((slide, row) => (
              // eslint-disable-next-line react/no-array-index-key
              <Slide key={row} slide={slide} row={row} small={small} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
