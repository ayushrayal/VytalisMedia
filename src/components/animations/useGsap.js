import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Runs a scoped `gsap.context` animation setup tied to a container ref
 * and automatically reverts all GSAP timelines & ScrollTriggers on unmount.
 */
export function useGsap(scopeRef, setupFn, deps = []) {
  useEffect(() => {
    const scope = scopeRef?.current;
    if (!scope) return undefined;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      setupFn(gsap, ScrollTrigger, mm);
    }, scope);

    return () => {
      ctx.revert();
      mm.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export { gsap, ScrollTrigger };
