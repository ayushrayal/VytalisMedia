import { useMemo, useRef } from 'react';
import { useGsap } from '../animations/useGsap';

const MANIFESTO_COPY =
  'Most agencies chase impressions. *We fix what drives revenue* — from paid media and performance creatives to CRO, UGC and production. All under one roof.';

/**
 * Agency belief section with word-by-word GSAP ScrollTrigger reveal.
 */
export default function Manifesto() {
  const sectionRef = useRef(null);

  const words = useMemo(() => {
    let highlight = false;
    return MANIFESTO_COPY.split(' ').map((token, idx) => {
      let clean = token;
      if (clean.startsWith('*')) {
        highlight = true;
        clean = clean.slice(1);
      }
      const endsHighlight = clean.endsWith('*');
      if (endsHighlight) {
        clean = clean.slice(0, -1);
      }
      const item = { id: `${idx}-${clean}`, text: clean, highlight };
      if (endsHighlight) {
        highlight = false;
      }
      return item;
    });
  }, []);

  useGsap(
    sectionRef,
    (gsap, ScrollTrigger, mm) => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const wordEls = gsap.utils.toArray('.manifesto-word');
        if (!wordEls.length) return;

        ScrollTrigger.create({
          trigger: '.manifesto-text',
          start: 'top 82%',
          end: 'bottom 42%',
          scrub: true,
          onUpdate: (self) => {
            const progress = self.progress;
            wordEls.forEach((el, idx) => {
              const threshold = idx / wordEls.length;
              el.classList.toggle('is-on', threshold <= progress);
            });
          },
        });
      });
    },
    []
  );

  return (
    <section ref={sectionRef} className="section pad manifesto-section">
      <div className="eyebrow rv">Our belief</div>
      <p className="manifesto-text">
        {words.map((word) => (
          <span
            key={word.id}
            className={`manifesto-word${word.highlight ? ' is-highlight' : ''}`}
          >
            {word.text}{' '}
          </span>
        ))}
      </p>
    </section>
  );
}
