import { TESTIMONIALS } from '../../data/testimonials';
import SectionHeading from '../common/SectionHeading';

/**
 * Editorial founder quotes carousel with clearly marked placeholders
 * until approved client testimonials are supplied.
 */
export default function Testimonials() {
  return (
    <section className="section testimonials-section">
      <div className="pad">
        <SectionHeading
          eyebrow="In their words"
          title="Founders,"
          emphasis="on the record."
        />
      </div>

      <div
        className="testimonials-track"
        data-lenis-prevent-horizontal
        role="region"
        aria-label="Client testimonials"
      >
        {TESTIMONIALS.map((item) => (
          <article key={item.id} className="quote-card">
            <p>{item.quote}</p>
            <div className="quote-meta">
              <span>{item.author}</span>
              <span className="quote-status">{item.status}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
