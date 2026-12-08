import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

/**
 * Smoothly interpolates a numeric display value whenever `target` changes.
 */
export function useAnimatedNumber(target, duration = 420) {
  const reducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    if (reducedMotion) {
      currentRef.current = target;
      setDisplayValue(target);
      return undefined;
    }

    const startValue = currentRef.current;
    const delta = target - startValue;
    if (Math.abs(delta) < 0.001) {
      setDisplayValue(target);
      return undefined;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = startValue + delta * eased;
      currentRef.current = next;
      setDisplayValue(next);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
        setDisplayValue(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration, reducedMotion]);

  return displayValue;
}
