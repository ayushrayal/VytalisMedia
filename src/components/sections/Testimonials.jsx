import { SHOW_SAMPLE_TESTIMONIALS, TESTIMONIALS } from '../../data/testimonials';
import SectionHeading from '../common/SectionHeading';
import StaggerTestimonials from '../common/StaggerTestimonials';

// Approved quotes always; sample quotes when SHOW_SAMPLE_TESTIMONIALS is enabled.
const VISIBLE = TESTIMONIALS.filter(
  (item) => item.approved || (item.sample && SHOW_SAMPLE_TESTIMONIALS)
);

/**
 * Client testimonials as staggered cards. Hidden only if no entries are enabled.
 */
export default function Testimonials() {
  if (!VISIBLE.length) return null;

  return (
    <section className="section testimonials-section">
      <div className="pad testimonials-head">
        <SectionHeading eyebrow="Clients" title="In their" emphasis="words." />
      </div>
      <StaggerTestimonials items={VISIBLE} />
    </section>
  );
}
