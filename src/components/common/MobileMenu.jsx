import { useEffect } from 'react';
import { Instagram, Linkedin, Mail } from 'lucide-react';
import { MOBILE_NAV_LINKS } from '../../data/navigation';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../../config/contact';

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
      <ul className="mobile-menu-socials" aria-label="Vytalis Media elsewhere">
        <li>
          <a
            href={SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram (opens in a new tab)"
            tabIndex={isOpen ? 0 : -1}
          >
            <Instagram aria-hidden="true" />
          </a>
        </li>
        <li>
          <a
            href={SOCIAL_LINKS.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn (opens in a new tab)"
            tabIndex={isOpen ? 0 : -1}
          >
            <Linkedin aria-hidden="true" />
          </a>
        </li>
        <li>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            aria-label={`Email ${CONTACT_EMAIL}`}
            title={CONTACT_EMAIL}
            tabIndex={isOpen ? 0 : -1}
          >
            <Mail aria-hidden="true" />
          </a>
        </li>
      </ul>
    </nav>
  );
}
