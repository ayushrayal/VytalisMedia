import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CLIENTS } from '../../data/clients';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import SectionHeading from '../common/SectionHeading';

/**
 * Editorial client showcase featuring The Pain Company, Thread & Button, JSB Wellness, and Oodle.
 * Displays grounded brand context and clean placeholders where campaign metrics/assets are pending.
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

    const handleMouseMove = (event) => {
      pointerPosRef.current.targetX = event.clientX;
      pointerPosRef.current.targetY = event.clientY;
    };

    const tick = () => {
      const p = pointerPosRef.current;
      p.x += (p.targetX - p.x) * 0.14;
      p.y += (p.targetY - p.y) * 0.14;

      if (previewRef.current) {
        previewRef.current.style.transform = `translate3d(${p.x + 24}px, ${p.y - 96}px, 0) scale(${
          hoveredClient ? 1 : 0.72
        })`;
      }
      rafId = requestAnimationFrame(tick);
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
                    <p>{client.summary}</p>
                    <span className="case-placeholder-tag">
                      {client.assetStatus}
                    </span>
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
        <small>{hoveredClient?.previewLabel || 'Brand showcase'}</small>
        <strong>{hoveredClient?.name || ''}</strong>
        <span>
          {hoveredClient?.websiteLabel
            ? `${hoveredClient.websiteLabel} · Click to view brief`
            : 'Click row to view brief'}
        </span>
      </div>
    </>
  );
}
