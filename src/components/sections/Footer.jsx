import { useEffect, useRef } from 'react';
import { ArrowUp, ArrowUpRight, Instagram, Linkedin, Mail } from 'lucide-react';
import logoImg from '../../assets/images/logo.png';
import { FOOTER_COLUMNS } from '../../data/navigation';
import { useGsap } from '../animations/useGsap';

const CONNECT_ICONS = { instagram: Instagram, linkedin: Linkedin, email: Mail };
const WORDMARK = 'VYTALIS';

/**
 * Periodic wave across two 1440-unit periods (so a layer drawn 200% wide can
 * drift by -50% and loop seamlessly). `waves`: [amplitude, cycles per period, phase].
 */
function wavePath(base, waves, fillTo) {
  const pts = [];
  for (let x = 0; x <= 2880; x += 12) {
    const y = waves.reduce((sum, [a, k, ph]) => sum + a * Math.sin((2 * Math.PI * k * x) / 1440 + ph), base);
    pts.push(`${x} ${y.toFixed(1)}`);
  }
  const line = `M${pts.join(' L')}`;
  return fillTo ? `${line} L2880 ${fillTo} L0 ${fillTo}Z` : line;
}

// Back echo line, yellow echo line, and the yellow tide itself.
const WAVE_BACK = wavePath(40, [[16, 1, 0], [7, 3, 1.2]]);
const WAVE_MID = wavePath(58, [[17, 2, 0.6], [7, 1, 2.1]]);
const WAVE_TIDE = wavePath(84, [[22, 1, 2.4], [10, 2, 0.3], [4, 5, 1]], 131);

/** One drifting wave layer (an SVG twice the footer's width). */
function WaveLayer({ className, d, filled }) {
  return (
    <svg className={`tide-layer ${className}`} viewBox="0 0 2880 130" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={d} vectorEffect={filled ? undefined : 'non-scaling-stroke'} />
    </svg>
  );
}

/**
 * Site footer: brand lockup, Services / Company link columns, Connect icons, and a yellow wave "tide" at the bottom carrying
 * the oversized VYTALIS wordmark. Columns rise in once; the tide lifts and the
 * wordmark letters surface from it with the scroll; the waves drift gently only
 * while the footer is on screen. All static under reduced motion.
 */
export default function Footer() {
  const footerRef = useRef(null);

  // Wave drift runs only while the footer is visible.
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      footer.classList.toggle('is-live', entry.isIntersecting);
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  useGsap(
    footerRef,
    (gsap, _ScrollTrigger, mm) => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.footer-reveal', {
          y: 28,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: { trigger: '.footer-grid', start: 'top 88%', once: true },
        });

        gsap.fromTo(
          '.footer-tide',
          { y: 70 },
          {
            y: 0,
            ease: 'none',
            scrollTrigger: { trigger: '.footer-tide', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
          }
        );

        gsap.fromTo(
          '.wordmark-letter',
          { yPercent: 105 },
          {
            yPercent: 0,
            ease: 'power2.out',
            stagger: 0.07,
            scrollTrigger: { trigger: '.footer-tide', start: 'top 92%', end: 'bottom bottom', scrub: 0.6 },
          }
        );
      });
    },
    []
  );

  return (
    <footer ref={footerRef} className="site-footer">
      <div className="pad">
        <div className="footer-grid">
          <div className="footer-brand footer-reveal">
            <a className="footer-lockup" href="#top" aria-label="Vytalis Media, back to top">
              <img src={logoImg} alt="" className="footer-logo" width="56" height="56" />
              <span>Vytalis Media</span>
            </a>
          </div>

          <nav className="footer-col footer-reveal" aria-label="Services">
            <h4>Services</h4>
            <ul>
              {FOOTER_COLUMNS.services.map((item) => (
                <li key={item.label}>
                  <a className="footer-link" href={item.href}>
                    <span>{item.label}</span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer-col footer-reveal" aria-label="Company">
            <h4>Company</h4>
            <ul>
              {FOOTER_COLUMNS.company.map((item) => (
                <li key={item.label}>
                  <a className="footer-link" href={item.href}>
                    <span>{item.label}</span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-col footer-connect footer-reveal">
            <h4>Connect</h4>
            <ul className="footer-socials" aria-label="Vytalis Media elsewhere">
              {FOOTER_COLUMNS.connect.map((item) => {
                const Icon = CONNECT_ICONS[item.icon];
                return (
                  <li key={item.icon}>
                    <a
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      aria-label={item.external ? `${item.label} (opens in a new tab)` : item.label}
                    >
                      {Icon ? <Icon aria-hidden="true" /> : null}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-tide">
        <div className="tide-waves" aria-hidden="true">
          <WaveLayer className="is-back" d={WAVE_BACK} />
          <WaveLayer className="is-mid" d={WAVE_MID} />
          <WaveLayer className="is-front" d={WAVE_TIDE} filled />
        </div>
        <div className="tide-body">
          <div className="footer-wordmark" aria-hidden="true">
            {WORDMARK.split('').map((letter, i) => (
              // eslint-disable-next-line react/no-array-index-key
              <span key={i} className="wordmark-letter">
                {letter}
              </span>
            ))}
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Vytalis Media</span>
            <span>Privacy · Terms</span>
            <a className="footer-top" href="#top">
              Back to top <ArrowUp aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
