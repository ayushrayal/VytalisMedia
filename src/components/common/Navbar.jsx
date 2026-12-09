import { useEffect, useState } from 'react';
import logoImg from '../../assets/images/logo.png';
import { NAV_LINKS, NAV_SECTION_IDS } from '../../data/navigation';
import { useSmartNavbar } from '../../hooks/useSmartNavbar';
import Button from './Button';
import MobileMenu from './MobileMenu';

/**
 * Fixed floating pill navigation (brand · links · CTA) with active section
 * tracking and the mobile drawer toggle. Hides while scrolling down, returns
 * on scroll up, and tucks away after 5 s idle (see useSmartNavbar).
 */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const { hidden, headerProps } = useSmartNavbar({ locked: menuOpen });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const elements = NAV_SECTION_IDS
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -50% 0px',
        threshold: 0.01,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header
        className={`site-header${scrolled ? ' scrolled' : ''}${hidden ? ' is-hidden' : ''}`}
        {...headerProps}
      >
        <div className="nav-shell">
          <a className="brand" href="#top" aria-label="Vytalis Media home">
            <img
              src={logoImg}
              alt="Vytalis Media logo"
              className="brand-mark"
              width="40"
              height="40"
            />
            <span>Vytalis Media</span>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                className={activeSection === link.id ? 'active' : undefined}
                aria-current={activeSection === link.id ? 'location' : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <Button variant="y" href="#book">
              Book a strategy call →
            </Button>
            <button
              type="button"
              className={`menu-toggle${menuOpen ? ' open' : ''}`}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        activeSection={activeSection}
      />
    </>
  );
}
