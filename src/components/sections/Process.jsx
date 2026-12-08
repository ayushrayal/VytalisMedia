import { useRef } from 'react';
import { PROCESS_STEPS, STUDIO_TILES } from '../../data/process';
import { useGsap } from '../animations/useGsap';
import SectionHeading from '../common/SectionHeading';

/**
 * Five-step agency process with GSAP ScrollTrigger timeline fill and parallax media tiles.
 */
export default function Process() {
  const sectionRef = useRef(null);

  useGsap(
    sectionRef,
    (gsap, ScrollTrigger, mm) => {
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set('.process-line-fill', { height: '100%' });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const steps = gsap.utils.toArray('.process-step');

        gsap.to('.process-line-fill', {
          height: '100%',
          ease: 'none',
          scrollTrigger: {
            trigger: '.process-timeline',
            start: 'top 65%',
            end: 'bottom 55%',
            scrub: true,
          },
        });

        steps.forEach((step) => {
          ScrollTrigger.create({
            trigger: step,
            start: 'top 62%',
            end: 'bottom 40%',
            toggleClass: { targets: step, className: 'active' },
          });
        });

        const tiles = gsap.utils.toArray('.studio-tile');
        tiles.forEach((tile) => {
          const speed = Number(tile.dataset.parallax || 0);
          gsap.fromTo(
            tile,
            { y: -speed },
            {
              y: speed,
              ease: 'none',
              scrollTrigger: {
                trigger: '.studio-tiles',
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });
      });
    },
    []
  );

  return (
    <section ref={sectionRef} className="section light-section pad" id="process">
      <SectionHeading
        eyebrow="How we work"
        title="Audit to scale,"
        emphasis="five moves."
      />

      <div className="process-timeline">
        <div className="process-line-fill" aria-hidden="true" />
        {PROCESS_STEPS.map((step) => (
          <div key={step.num} className="process-step rv">
            <small>{step.num}</small>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
        ))}
      </div>

      <div className="studio-tiles">
        {STUDIO_TILES.map((tile) => (
          <div
            key={tile.id}
            className="studio-tile"
            data-parallax={tile.parallax}
          >
            <span>{tile.title}</span>
            <span className="studio-tile-tag">{tile.tag}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
