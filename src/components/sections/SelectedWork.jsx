import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CLIENTS } from '../../data/clients';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import SectionHeading from '../common/SectionHeading';

// Never enlarge supplied artwork beyond this multiple of its native size, so
// low-resolution logos are not blown up into a blur.
const MAX_LOGO_SCALE = 2;

/** Supplied logo, contained inside a white plate without stretching or cropping. */
function LogoPlate({ client, className = '' }) {
  return (
    <span className={`case-logo-plate ${className}`.trim()}>
      <img
        src={client.logo.src}
        width={client.logo.width}
        height={client.logo.height}
        alt=""
        decoding="async"
        draggable="false"
        style={{
          maxWidth: `${client.logo.width * MAX_LOGO_SCALE}px`,
          maxHeight: `${client.logo.height * MAX_LOGO_SCALE}px`,
        }}
      />
    </span>
  );
}

/**
 * Selected work: full-width brand rows. Hovering a row previews the brand's logo in
 * the floating card that follows the pointer; clicking a row expands the brand's
 * details inline beneath it (one at a time). Touch screens show the logo inside the
 * expanded row instead of the floating card.
 */
export default function SelectedWork() {
  const [openId, setOpenId] = useState(null);
  const [hoveredClient, setHoveredClient] = useState(null);
  const previewRef = useRef(null);
  const pointerPosRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return undefined;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return undefined;

    let rafId = 0;

    // The card eases after the pointer; the loop only runs while it is still
    // catching up, instead of writing a style on every frame forever.
    const tick = () => {
      const p = pointerPosRef.current;
      p.x += (p.targetX - p.x) * 0.14;
      p.y += (p.targetY - p.y) * 0.14;

      if (previewRef.current) {
        previewRef.current.style.transform = `translate3d(${p.x + 24}px, ${p.y - 96}px, 0) scale(${
          hoveredClient ? 1 : 0.72
        })`;
      }
      const settled = Math.abs(p.targetX - p.x) < 0.3 && Math.abs(p.targetY - p.y) < 0.3;
      rafId = settled ? 0 : requestAnimationFrame(tick);
    };

    const handleMouseMove = (event) => {
      pointerPosRef.current.targetX = event.clientX;
      pointerPosRef.current.targetY = event.clientY;
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, [hoveredClient, reducedMotion]);

  const toggleRow = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <>
      <section className="section pad work-section" id="work">
        <SectionHeading
          eyebrow="Selected work"
          title="Brands we partner"
          emphasis="with."
        />

        <div className="work-list">
          {CLIENTS.map((client) => {
            const isOpen = openId === client.id;
            const detailId = `case-detail-${client.id}`;
            return (
              <article
                key={client.id}
                className={`case-row rv${isOpen ? ' open' : ''}`}
                onMouseEnter={() => setHoveredClient(client)}
                onMouseLeave={() => setHoveredClient(null)}
              >
                <button
                  type="button"
                  className="case-row-trigger"
                  aria-expanded={isOpen}
                  aria-controls={detailId}
                  onClick={() => toggleRow(client.id)}
                  data-cursor="expand"
                >
                  <small className="case-index">{client.num}</small>
                  <h3>{client.name}</h3>
                  <span className="case-sector">{client.sector}</span>
                  <span className="case-arrow" aria-hidden="true">
                    <ArrowRight size={26} strokeWidth={1.8} />
                  </span>
                </button>

                {isOpen ? (
                  <div id={detailId} className="case-detail">
                    <div className="case-detail-logo" aria-hidden="true">
                      <LogoPlate client={client} />
                    </div>
                    {client.description.map((paragraph) => (
                      <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                    ))}
                    {client.closing ? <p className="case-closing">{client.closing}</p> : null}
                    {client.stats ? (
                      <dl className="case-stats">
                        {client.stats.map((stat) => (
                          <div key={stat.label}>
                            <dt>{stat.label}</dt>
                            <dd>{stat.value}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>

      <div
        ref={previewRef}
        className={`case-preview-float${hoveredClient ? ' visible' : ''}`}
        aria-hidden="true"
      >
        {/* All logos stay mounted so switching rows never waits on an image load. */}
        {CLIENTS.map((client) => (
          <LogoPlate
            key={client.id}
            client={client}
            className={hoveredClient?.id === client.id ? 'is-active' : ''}
          />
        ))}
      </div>
    </>
  );
}
