import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger } from './useGsap';

// Calm in-out curve for anchor jumps: no sudden start, soft landing.
const easeInOutQuart = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

/**
 * Site-wide smooth scrolling.
 *
 * Mouse-wheel input is eased (Lenis) and kept in lockstep with GSAP's ticker and
 * ScrollTrigger, so scroll-linked animations never stutter or lag behind the
 * page. Touch scrolling stays fully native (no hijacking on phones/tablets),
 * horizontal gestures inside horizontal scrollers stay native, and in-page
 * anchor links glide to their section instead of jumping.
 *
 * Skipped entirely when the visitor prefers reduced motion.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const lenis = new Lenis({
      lerp: 0.11,
      wheelMultiplier: 1,
      smoothWheel: true,
      syncTouch: false,
      gestureOrientation: 'vertical',
    });

    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (hash.length < 2) return;
      let target = null;
      try {
        target = document.querySelector(decodeURIComponent(hash));
      } catch {
        return;
      }
      if (!target) return;

      event.preventDefault();
      // Lenis already honours `scroll-padding-top` (global.css), which keeps the
      // section clear of the floating navbar.
      const distance = Math.abs(target.getBoundingClientRect().top);
      lenis.scrollTo(target, {
        duration: Math.min(1.8, 0.9 + distance / 5000),
        easing: easeInOutQuart,
        force: true,
      });
      if (window.location.hash !== hash) window.history.pushState(null, '', hash);
    };

    // Runs after React's own handlers (e.g. the mobile menu closing itself).
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('click', onClick);
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);
}
