import { useEffect, useRef } from 'react';
import { SERVICE_TICKETS, SERVICES } from '../../data/services';
import SectionHeading from '../common/SectionHeading';

// Copies of the ticket list in the marquee track. The track animates by -50%
// (one copy), and one copy of ten tickets is far wider than any screen, so two
// copies loop seamlessly. Only the first copy is exposed to assistive tech.
const TICKET_COPIES = 2;
// After a touch, how long the touched ticket stays lit / the strip stays paused.
const TOUCH_HOLD_MS = 1100;

/**
 * Touch support for the ticket strip: pressing pauses the marquee and lights
 * the touched ticket (the touch equivalent of the desktop hover state).
 * Class changes are applied directly so the strip never re-renders.
 */
function useTicketTouch() {
  const ref = useRef(null);

  useEffect(() => {
    const strip = ref.current;
    if (!strip) return undefined;
    let releaseTimer = 0;
    let lit = null;

    const onDown = (event) => {
      if (event.pointerType === 'mouse') return;
      window.clearTimeout(releaseTimer);
      strip.classList.add('is-held');
      const ticket = event.target.closest('.ticket-item');
      if (lit && lit !== ticket) lit.classList.remove('is-touched');
      lit = ticket;
      lit?.classList.add('is-touched');
    };
    const onUp = (event) => {
      if (event.pointerType === 'mouse') return;
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(() => {
        strip.classList.remove('is-held');
        lit?.classList.remove('is-touched');
        lit = null;
      }, TOUCH_HOLD_MS);
    };

    strip.addEventListener('pointerdown', onDown, { passive: true });
    strip.addEventListener('pointerup', onUp, { passive: true });
    strip.addEventListener('pointercancel', onUp, { passive: true });
    return () => {
      window.clearTimeout(releaseTimer);
      strip.removeEventListener('pointerdown', onDown);
      strip.removeEventListener('pointerup', onUp);
      strip.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return ref;
}

/**
 * Sticky stacked service cards ("Six capabilities. One Growth Engine.") + a
 * ticket-stub marquee of studio capabilities.
 */
export default function Services() {
  const stripRef = useTicketTouch();

  return (
    <section className="section pad services-section" id="fix">
      <SectionHeading
        eyebrow="Services"
        title="Six capabilities."
        emphasis="One Growth Engine."
      />

      <div className="stack-list">
        {SERVICES.map((service, idx) => (
          <article
            key={service.id}
            className={`stack-card ${service.variantClass}`}
            style={{ '--i': idx }}
          >
            <div>
              <small>{service.code}</small>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <span className="stack-metric-pill">{service.metricPill}</span>
            </div>
            <div className="stack-num" aria-hidden="true">
              {service.num}
            </div>
          </article>
        ))}
      </div>

      <div ref={stripRef} className="service-marquee rv" data-lenis-prevent-horizontal>
        <div className="service-marquee-track">
          {Array.from({ length: TICKET_COPIES }, (_, copy) => (
            <ul
              key={copy}
              className="service-tickets"
              aria-label={copy === 0 ? 'Studio capabilities' : undefined}
              aria-hidden={copy === 0 ? undefined : 'true'}
            >
              {SERVICE_TICKETS.map((ticket, idx) => (
                <li key={ticket.title} className="ticket-item">
                  <div className="ticket">
                    <div className="ticket-main">
                      <span className="ticket-title">{ticket.title}</span>
                      {ticket.label ? <span className="ticket-label">{ticket.label}</span> : null}
                    </div>
                    <span className="ticket-stub" aria-hidden="true">
                      <span className="ticket-no">No.</span>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
