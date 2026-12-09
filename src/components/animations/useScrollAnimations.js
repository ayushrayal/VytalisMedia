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
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 1,
              ease: 'power2.out',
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
