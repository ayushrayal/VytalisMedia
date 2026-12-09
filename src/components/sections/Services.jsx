import { SERVICE_CHIPS, SERVICES } from '../../data/services';
import SectionHeading from '../common/SectionHeading';

// Copies of the tag list rendered in the marquee track. The track animates by
// -50% (half the copies), so each half must be at least one viewport wide for
// a seamless loop on very wide screens. Only the first copy is exposed to
// assistive tech; the rest are aria-hidden duplicates.
const CHIP_COPIES = 4;

function ServiceVisual({ type }) {
  if (type === 'rings') {
    return (
      <div className="stack-visual vz-rings" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    );
  }

  if (type === 'rotator') {
    return (
      <div className="stack-visual" aria-hidden="true">
        <div className="vz-rot" />
      </div>
    );
  }

  if (type === 'bars') {
    return (
      <div className="stack-visual" aria-hidden="true">
        <div className="vz-bars">
          <span style={{ animationDelay: '-0.2s' }} />
          <span style={{ animationDelay: '-0.9s' }} />
          <span style={{ animationDelay: '-1.4s' }} />
          <span style={{ animationDelay: '-0.5s' }} />
          <span style={{ animationDelay: '-1.9s' }} />
        </div>
      </div>
    );
  }

  return (
    <div className="stack-visual" aria-hidden="true">
      <div className="vz-play" />
    </div>
  );
}

/**
 * Sticky stacked service cards ("Six capabilities. One Growth Engine.") + supporting
 * capability chips.
 */
export default function Services() {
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
            <ServiceVisual type={service.visualType} />
            <div className="stack-num" aria-hidden="true">
              {service.num}
            </div>
          </article>
        ))}
      </div>

      <div className="service-marquee rv" data-lenis-prevent-horizontal>
        <div className="service-marquee-track">
          {Array.from({ length: CHIP_COPIES }, (_, copy) => (
            <ul
              key={copy}
              className="service-chips"
              aria-label={copy === 0 ? 'Additional studio capabilities' : undefined}
              aria-hidden={copy === 0 ? undefined : 'true'}
            >
              {SERVICE_CHIPS.map((chip) => (
                <li key={chip}>{chip}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
