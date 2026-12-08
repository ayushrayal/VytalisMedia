import { SERVICE_CHIPS, SERVICES } from '../../data/services';
import SectionHeading from '../common/SectionHeading';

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
 * Sticky stacked service cards ("Six fixes. One studio.") + supporting capability chips.
 * Preserves the Ongoing CRO card layout and visual design intact.
 */
export default function Services() {
  return (
    <section className="section pad services-section" id="fix">
      <SectionHeading
        eyebrow="What we fix"
        title="Six fixes."
        emphasis="One studio."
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

      <div className="service-chips rv" aria-label="Additional studio capabilities">
        {SERVICE_CHIPS.map((chip) => (
          <span key={chip}>{chip}</span>
        ))}
      </div>
    </section>
  );
}
