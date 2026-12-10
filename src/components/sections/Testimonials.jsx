import { CLIENT_RESULTS } from '../../data/testimonials';
import SectionHeading from '../common/SectionHeading';
import StaggerTestimonials from '../common/StaggerTestimonials';

/**
 * Client success stories as staggered cards: client, business and the result
 * achieved (no quotes). Content comes from `CLIENT_RESULTS`.
 */
export default function Testimonials() {
  if (!CLIENT_RESULTS.length) return null;

  return (
    <section className="section testimonials-section">
      <div className="pad testimonials-head">
        <SectionHeading eyebrow="Clients" title="What our clients" emphasis="achieved." />
      </div>
      <StaggerTestimonials items={CLIENT_RESULTS} label="Client success stories" noun="client story" />
    </section>
  );
}
