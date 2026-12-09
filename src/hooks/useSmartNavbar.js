import { useCallback, useEffect, useRef, useState } from 'react';

// Within this distance of the top the navbar is always shown.
const TOP_ZONE = 80;
// Ignore scroll jitter smaller than this (px) before deciding a direction.
const DIRECTION_THRESHOLD = 8;
// Hide after this long without scrolling or interaction.
const IDLE_MS = 5000;
// Desktop: moving the mouse into this strip at the top reveals the navbar.
const REVEAL_EDGE = 16;

/**
 * Smart auto-hide for the fixed navbar.
 *
 * - Scrolling down hides it; scrolling up shows it straight away.
 * - After 5 s without scrolling it hides again (timer resets on every scroll).
 * - Always visible near the top of the page, while `locked` (mobile menu
 *   open), while hovered and while anything inside it has keyboard focus.
 * - On fine pointers, nudging the mouse to the top edge reveals it.
 *
 * Scroll work runs at most once per frame and React state only changes when
 * visibility actually flips. Returns { hidden, headerProps }.
 */
export function useSmartNavbar({ locked = false } = {}) {
  const [hidden, setHidden] = useState(false);
  const hiddenRef = useRef(false);
  const lockedRef = useRef(locked);
  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const anchorY = useRef(0);
  const idleTimer = useRef(0);

  const apply = useCallback((next) => {
    if (hiddenRef.current === next) return;
    hiddenRef.current = next;
    setHidden(next);
  }, []);

  const canHide = useCallback(
    () => window.scrollY > TOP_ZONE && !lockedRef.current && !hoverRef.current && !focusRef.current,
    []
  );

  const scheduleIdle = useCallback(() => {
    window.clearTimeout(idleTimer.current);
    if (window.scrollY <= TOP_ZONE) return;
    idleTimer.current = window.setTimeout(() => {
      if (canHide()) apply(true);
    }, IDLE_MS);
  }, [apply, canHide]);

  const reveal = useCallback(() => {
    apply(false);
    scheduleIdle();
  }, [apply, scheduleIdle]);

  // Scroll direction (rAF-throttled).
  useEffect(() => {
    let ticking = false;
    anchorY.current = window.scrollY;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      if (y <= TOP_ZONE) {
        window.clearTimeout(idleTimer.current);
        anchorY.current = y;
        apply(false);
        return;
      }
      const dy = y - anchorY.current;
      if (Math.abs(dy) >= DIRECTION_THRESHOLD) {
        if (dy > 0) {
          if (canHide()) apply(true);
        } else {
          apply(false);
        }
        anchorY.current = y;
      }
      scheduleIdle();
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(idleTimer.current);
    };
  }, [apply, canHide, scheduleIdle]);

  // Mobile menu open: keep it shown; closing restarts the idle countdown.
  useEffect(() => {
    lockedRef.current = locked;
    if (locked) {
      window.clearTimeout(idleTimer.current);
      apply(false);
    } else {
      scheduleIdle();
    }
  }, [locked, apply, scheduleIdle]);

  // Desktop: mouse at the very top edge reveals the navbar.
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;
    const onMove = (e) => {
      if (e.clientY <= REVEAL_EDGE && hiddenRef.current) reveal();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reveal]);

  const headerProps = {
    onPointerEnter: (e) => {
      if (e.pointerType === 'mouse') {
        hoverRef.current = true;
        window.clearTimeout(idleTimer.current);
      }
    },
    onPointerLeave: (e) => {
      if (e.pointerType === 'mouse') {
        hoverRef.current = false;
        scheduleIdle();
      }
    },
    // Only keyboard focus holds it open; a mouse click leaves focus on the
    // link, which must not stop it from tucking away later.
    onFocus: (e) => {
      if (!e.target.matches(':focus-visible')) return;
      focusRef.current = true;
      window.clearTimeout(idleTimer.current);
      apply(false);
    },
    onBlur: (e) => {
      if (e.currentTarget.contains(e.relatedTarget)) return;
      focusRef.current = false;
      scheduleIdle();
    },
  };

  return { hidden, headerProps };
}
