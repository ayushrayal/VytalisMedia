import { useRef } from 'react';
import logoImg from '../../assets/images/logo.png';
import { FOOTER_COLUMNS } from '../../data/navigation';
import { useGsap } from '../animations/useGsap';

/**
 * Responsive site footer with verified links, placeholder notice, and a full-width
 * brand wordmark that rises into place as the footer scrolls in.
 */
export default function Footer() {
  const footerRef = useRef(null);

  useGsap(
    footerRef,
    (gsap, _ScrollTrigger, mm) => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.footer-wordmark',
          { yPercent: 38 },
          {
            yPercent: 10,
            ease: 'none',
            scrollTrigger: {
              trigger: footerRef.current,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: 0.6,
            },
          }
        );
      });
    },
    []
  );

  return (
    <footer ref={footerRef} className="site-footer">
      <div className="pad">
        <div className="footer-grid rv">
          <div>
            <a className="brand" href="#top" aria-label="Back to top">
              <img
                src={logoImg}
                alt="Vytalis Media logo"
                className="brand-mark"
                width="40"
                height="40"
              />
              <span>Vytalis Media</span>
            </a>
            <p className="footer-tagline">
              Fixing what stops brands from scaling.
            </p>
          </div>

          <nav aria-label="Services">
            <h4>Services</h4>
            {FOOTER_COLUMNS.services.map((item) => (
              <a key={item.label} className="footer-link" href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <nav aria-label="Company">
            <h4>Company</h4>
            {FOOTER_COLUMNS.company.map((item) => (
              <a key={item.label} className="footer-link" href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div>
            <h4>Connect</h4>
            {FOOTER_COLUMNS.connect.map((item) =>
              item.href ? (
                <a
                  key={item.label}
                  className="footer-link"
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                >
                  {item.label}
                </a>
              ) : (
                <span key={item.label} className="footer-link muted">
                  {item.label}
                </span>
              )
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Vytalis Media · *Illustrative placeholder benchmarks
          </span>
          <span>Privacy · Terms</span>
        </div>
      </div>

      <div className="footer-wordmark" aria-hidden="true">
        VYTALIS
      </div>
    </footer>
  );
}
