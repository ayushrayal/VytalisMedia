import { useEffect, useRef, useState } from 'react';
import { TESTIMONIALS } from '../../data/testimonials';
import SectionHeading from '../common/SectionHeading';

const APPROVED = TESTIMONIALS.filter((item) => item.approved);
const SWIPE_PX = 60;

/**
 * Where a card sits relative to the active one: 0 is the front card, 1 and 2
 * peek out behind it, the card just dismissed waits off to the left (so going
 * back brings it in from there; only with 4+ cards) and the rest wait hidden at
 * the back.
 */
function slotFor(index, active, count) {
  const offset = (index - active + count) % count;
  if (count > 3 && offset === count - 1) return 'gone';
  if (offset > 2) return 'hidden';
  return String(offset);
}

/**
 * Approved client quotes as an interactive stack of cards. The front card is
 * dismissed to the left to reveal the next one; prev/next buttons, ←/→ keys
 * and horizontal swipes all move through the stack. Hidden until at least one
 * approved testimonial exists in src/data/testimonials.js.
 */
export default function Testimonials() {
  const [active, setActive] = useState(0);
  const dragRef = useRef(null);
  const [dragX, setDragX] = useState(0);
  const count = APPROVED.length;

  useEffect(() => {
    if (active >= count) setActive(0);
  }, [active, count]);

  if (!count) return null;

  const go = (step) => setActive((prev) => (prev + step + count) % count);

  const onPointerDown = (e) => {
    if (count < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    dragRef.current = { x: e.clientX, id: e.pointerId };
  };
  const onPointerMove = (e) => {
    if (!dragRef.current || e.pointerId !== dragRef.current.id) return;
    setDragX(e.clientX - dragRef.current.x);
  };
  const endDrag = (e) => {
    if (!dragRef.current || e.pointerId !== dragRef.current.id) return;
    const dx = e.clientX - dragRef.current.x;
    dragRef.current = null;
    setDragX(0);
    if (e.type === 'pointerup' && Math.abs(dx) > SWIPE_PX) go(dx < 0 ? 1 : -1);
  };

  const current = APPROVED[active] ?? APPROVED[0];

  return (
    <section className="section pad testimonials-section" aria-roledescription="carousel">
      <div className="testimonials-layout">
        <div className="testimonials-intro">
          <SectionHeading eyebrow="Clients" title="In their" emphasis="words." />
          {count > 1 ? (
            <div className="testimonial-controls">
              <button type="button" className="testimonial-nav" onClick={() => go(-1)} aria-label="Previous testimonial">
                <span aria-hidden="true">←</span>
              </button>
              <span className="testimonial-count" aria-hidden="true">
                {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
              <button type="button" className="testimonial-nav" onClick={() => go(1)} aria-label="Next testimonial">
                <span aria-hidden="true">→</span>
              </button>
            </div>
          ) : null}
        </div>

        <div
          className="testimonial-stack"
          role="group"
          aria-label={`Testimonial ${active + 1} of ${count}`}
          tabIndex={count > 1 ? 0 : -1}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(1);
            if (e.key === 'ArrowLeft') go(-1);
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {APPROVED.map((item, index) => {
            const slot = slotFor(index, active, count);
            const isFront = slot === '0';
            return (
              <figure
                key={item.id}
                className="testimonial-card"
                data-slot={slot}
                aria-hidden={!isFront}
                style={isFront && dragX ? { '--drag': `${dragX}px` } : undefined}
              >
                <blockquote>
                  <p>{item.quote}</p>
                </blockquote>
                <figcaption>
                  <strong>{item.name}</strong>
                  {item.role || item.company ? (
                    <span>{[item.role, item.company].filter(Boolean).join(', ')}</span>
                  ) : null}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {current.quote} — {current.name}
      </p>
    </section>
  );
}
