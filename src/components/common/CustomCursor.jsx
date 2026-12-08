import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Smooth blend-mode cursor for fine pointers that expands over interactive controls.
 */
export default function CustomCursor() {
  const cursorRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return undefined;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return undefined;

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;

    const interactiveSelector = 'a, button, summary, input[type="range"], [data-cursor="expand"]';

    const handleMouseMove = (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
    };

    const handlePointerOver = (event) => {
      if (event.target.closest(interactiveSelector)) {
        setExpanded(true);
      }
    };

    const handlePointerOut = (event) => {
      if (event.target.closest(interactiveSelector)) {
        setExpanded(false);
      }
    };

    const render = () => {
      curX += (mouseX - curX) * 0.24;
      curY += (mouseY - curY) * 0.24;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${curX - 7}px, ${curY - 7}px, 0)`;
      }
      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseover', handlePointerOver);
    document.addEventListener('mouseout', handlePointerOut);
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseover', handlePointerOver);
      document.removeEventListener('mouseout', handlePointerOut);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      ref={cursorRef}
      className={`custom-cursor${expanded ? ' is-expanded' : ''}`}
      aria-hidden="true"
    />
  );
}
