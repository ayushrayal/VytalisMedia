import { useEffect, useState } from 'react';
import Button from './Button';

/**
 * Floating bottom-right conversion CTA shown between Hero and Final CTA, hidden while
 * a [data-sticky-cta-hide] block is on screen.
 */
export default function StickyCTA() {
  const [pastHero, setPastHero] = useState(false);
  const [suppressed, setSuppressed] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const doc = document.documentElement;
      const scrollY = window.scrollY;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      const progress = maxScroll > 0 ? scrollY / maxScroll : 0;
      setPastHero(scrollY > window.innerHeight && progress < 0.88);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibility);
  }, []);

  // Hide while a block that carries its own booking CTA (e.g. the Results
  // calculator) is on screen, so the floating button never covers it.
  useEffect(() => {
    const targets = document.querySelectorAll('[data-sticky-cta-hide]');
    if (!targets.length) return undefined;

    const onScreen = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      });
      setSuppressed(onScreen.size > 0);
    });

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const visible = pastHero && !suppressed;

  return (
    <Button
      variant="y"
      href="#book"
      className={`sticky-cta${visible ? ' show' : ''}`}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      Book a call →
    </Button>
  );
}
