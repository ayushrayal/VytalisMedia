import { CONTACT_EMAIL } from '../../config/contact';
import Button from '../common/Button';

/**
 * High-impact closing conversion section.
 */
export default function FinalCTA() {
  return (
    <section className="section final-cta pad" data-sticky-cta-hide>
      <div className="eyebrow rv">Let’s talk</div>
      <h2 className="rv">
        Let’s look at <em>your numbers.</em>
      </h2>
      <div className="hero-cta-group final-cta-actions rv">
        <Button variant="k" href="#book">
          Book a strategy call →
        </Button>
        <Button
          variant="outline-dark"
          href={`mailto:${CONTACT_EMAIL}`}
        >
          {CONTACT_EMAIL}
        </Button>
      </div>
    </section>
  );
}
