import Button from '../common/Button';

/**
 * High-impact closing conversion section.
 */
export default function FinalCTA() {
  return (
    <section className="section final-cta pad">
      <div className="eyebrow rv">Let’s talk</div>
      <h2 className="rv">
        Ready to scale <em>profitably?</em>
      </h2>
      <div className="hero-cta-group rv">
        <Button variant="k" href="#book">
          Book a strategy call →
        </Button>
        <Button
          variant="outline-dark"
          href="mailto:hello@vytalismedia.com"
        >
          hello@vytalismedia.com
        </Button>
      </div>
    </section>
  );
}
