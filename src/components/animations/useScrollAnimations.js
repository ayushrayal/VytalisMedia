import { useGsap } from './useGsap';

/**
 * Applies clean ScrollTrigger reveal animations to `.rv` elements inside `scopeRef`.
 * Respects `prefers-reduced-motion`.
 */
export function useScrollAnimations(scopeRef) {
  useGsap(
    scopeRef,
    (gsap, _ScrollTrigger, mm) => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const revealEls = gsap.utils.toArray('.rv');
        revealEls.forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 36 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                once: true,
              },
            }
          );
        });
      });
    },
    []
  );
}
