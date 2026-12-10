import { TESTIMONIALS } from '../../data/testimonials';
import SectionHeading from '../common/SectionHeading';
import StaggerTestimonials from '../common/StaggerTestimonials';

/**
 * Client testimonials as staggered quote cards. Content comes from
 * `TESTIMONIALS` in src/data/testimonials.js.
 */
export default function Testimonials() {
  if (!TESTIMONIALS.length) return null;

  return (
    <section className="section testimonials-section">
      <div className="pad testimonials-head">
        <SectionHeading eyebrow="Clients" title="In their" emphasis="words." />
      </div>
      <StaggerTestimonials items={TESTIMONIALS} />
    </section>
  );
}
