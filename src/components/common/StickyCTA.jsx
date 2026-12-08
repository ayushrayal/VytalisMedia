import { useEffect, useState } from 'react';
import Button from './Button';

/**
 * Floating bottom-right conversion CTA shown between Hero and Final CTA.
 */
export default function StickyCTA() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const doc = document.documentElement;
      const scrollY = window.scrollY;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      const progress = maxScroll > 0 ? scrollY / maxScroll : 0;
      setVisible(scrollY > window.innerHeight && progress < 0.88);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibility);
  }, []);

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
