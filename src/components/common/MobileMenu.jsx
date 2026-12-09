import { useEffect } from 'react';
import { MOBILE_NAV_LINKS } from '../../data/navigation';
import { CONTACT_EMAIL } from '../../config/contact';

/**
 * Full-screen circular clip-path mobile navigation drawer.
 */
export default function MobileMenu({ isOpen, onClose, activeSection }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <nav
      id="mobile-navigation"
      className={`mobile-menu${isOpen ? ' open' : ''}`}
      data-lenis-prevent
      aria-label="Mobile navigation"
      aria-hidden={!isOpen}
    >
      {MOBILE_NAV_LINKS.map((link) => (
        <a
          key={link.id}
          href={link.href}
          className={activeSection === link.id ? 'active' : undefined}
          tabIndex={isOpen ? 0 : -1}
          onClick={onClose}
        >
          {link.label}
        </a>
      ))}
      <div className="mobile-menu-meta">
        {CONTACT_EMAIL} · Performance Marketing &amp; Creative Studio
      </div>
    </nav>
  );
}
