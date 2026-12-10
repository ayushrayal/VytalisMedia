import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Staggered testimonial cards, adapted from "Stagger Testimonials" by
 * Vaibhav Kumar Singh (21st.dev/@vaib215) to plain CSS + React state.
 *
 * Cards hold either a quote (`quote`, `role`, `company`) or a client result
 * (`achievement`, `business`, optional `highlight` emphasised inside it).
 *
 * Cards sit side by side around a lifted centre card; neighbours tilt in
 * alternating directions. Clicking a card, the arrow buttons, ←/→ keys or a
 * horizontal swipe rotate the deck; the card that wraps round re-enters at the
 * far edge. No continuous animation runs: cards only move when asked to.
 */

// Card geometry per breakpoint. `spread` = horizontal distance between card
// centres as a fraction of card width; `lift` raises the active card.
// Sized for the full approved quotes (up to ~100 words) without cropping.
const LAYOUTS = {
  desktop: { width: 420, height: 600, spread: 1 / 1.5, lift: 65, tilt: 2.5, stage: 800 },
  tablet: { width: 380, height: 580, spread: 1 / 1.45, lift: 50, tilt: 2, stage: 780 },
  // Phones: one card in focus, neighbours only peek in from the edges. Cards
  // use the screen width and fit their own text (no empty space under short
  // quotes); the stage is sized to the tallest card.
  mobile: { width: 300, height: 'auto', spread: 1 / 1.08, lift: 30, tilt: 1.5, stage: 'auto' },
};

const SWIPE_PX = 50;

function useLayout() {
  const pick = () => {
    if (typeof window === 'undefined') return LAYOUTS.desktop;
    if (window.matchMedia('(min-width: 1024px)').matches) return LAYOUTS.desktop;
    if (window.matchMedia('(min-width: 640px)').matches) return LAYOUTS.tablet;
    return { ...LAYOUTS.mobile, width: Math.min(340, window.innerWidth - 48) };
  };
  const [layout, setLayout] = useState(pick);
  useEffect(() => {
    const update = () => setLayout(pick());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return layout;
}

const initialsOf = (name) =>
  name
    .replace(/[^\p{L}\s]/gu, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

function Avatar({ name, image }) {
  if (image) {
    return <img className="stagger-avatar" src={image} alt="" width="48" height="56" loading="lazy" />;
  }
  return (
    <span className="stagger-avatar is-initials" aria-hidden="true">
      {initialsOf(name)}
    </span>
  );
}

/** The achievement with its `highlight` phrase marked, if present. */
function Achievement({ text, highlight }) {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark>{highlight}</mark>
      {text.slice(at + highlight.length)}
    </>
  );
}

function TestimonialCard({ item, position, layout, onSelect, index, total }) {
  const isCenter = position === 0;
  const odd = position % 2 !== 0;
  const x = layout.width * layout.spread * position;
  const y = isCenter ? -layout.lift : odd ? 15 : -15;
  const rotate = isCenter ? 0 : odd ? layout.tilt : -layout.tilt;
  const attribution = [item.role, item.company].filter(Boolean).join(', ');

  return (
    <figure
      className={`stagger-card${isCenter ? ' is-center' : ''}`}
      style={{
        width: layout.width,
        height: layout.height,
        // Fixed-height cards are centred in the stage; content-height cards
        // (phones) hang from the top so short quotes don't float mid-stage.
        ...(layout.height === 'auto' ? { top: layout.lift + 20 } : null),
        transform: `translate(-50%, ${layout.height === 'auto' ? '0' : '-50%'}) translateX(${x}px) translateY(${y}px) rotate(${rotate}deg)`,
        zIndex: isCenter ? 10 : 5 - Math.min(Math.abs(position), 4),
      }}
      aria-hidden={isCenter ? undefined : 'true'}
      onClick={() => !isCenter && onSelect(position)}
    >
      <span className="stagger-corner-line" aria-hidden="true" />
      <div className="stagger-card-head">
        <Avatar name={item.name} image={item.image} />
        {item.achievement ? (
          <span className="stagger-index">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        ) : item.service ? (
          <span className="stagger-service">{item.service}</span>
        ) : null}
      </div>
      {item.achievement ? (
        <>
          <p className="stagger-result">
            <Achievement text={item.achievement} highlight={item.highlight} />
          </p>
          <figcaption className="stagger-client">
            <strong>{item.name}</strong>
            <span>{item.business}</span>
          </figcaption>
        </>
      ) : (
        <>
          <blockquote className="stagger-quote">
            <p>“{item.quote}”</p>
          </blockquote>
          <figcaption className="stagger-by">
            — {item.name}
            {attribution ? `, ${attribution}` : ''}
          </figcaption>
        </>
      )}
    </figure>
  );
}

/** Rotate the list so the first entry starts in the centre. */
function arrange(items) {
  const center = Math.floor(items.length / 2);
  const list = items.map((item, index) => ({ ...item, key: item.id, index }));
  return [...list.slice(list.length - center), ...list.slice(0, list.length - center)];
}

export default function StaggerTestimonials({ items, label = 'Client testimonials', noun = 'testimonial' }) {
  const layout = useLayout();
  const stageRef = useRef(null);
  const [fitStage, setFitStage] = useState(0);
  const counter = useRef(0);
  const [list, setList] = useState(() => arrange(items));
  const swipe = useRef(null);

  useEffect(() => {
    setList(arrange(items));
  }, [items]);

  // Auto-height layouts (phones): the stage follows the card in focus, so the
  // arrows sit just below it whatever the quote's length (height animates).
  useLayoutEffect(() => {
    if (layout.stage !== 'auto') return undefined;
    const stage = stageRef.current;
    if (!stage) return undefined;
    const measure = () => {
      const card = stage.querySelector('.stagger-card.is-center');
      const h = card ? card.offsetHeight : 0;
      // card top (20px once lifted) + card + gap + arrows (56px) + bottom gap
      setFitStage(h ? Math.ceil(20 + h + 32 + 56 + 16) : 0);
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
    return undefined;
  }, [layout, items, list]);

  const centerIndex = Math.floor(list.length / 2);

  // Rotate the deck: positive steps bring cards from the right into the centre.
  const move = (steps) => {
    if (!steps) return;
    setList((prev) => {
      const next = [...prev];
      const relabel = (item) => {
        counter.current += 1;
        return { ...item, key: `${item.id}-${counter.current}` };
      };
      if (steps > 0) {
        for (let i = 0; i < steps; i += 1) next.push(relabel(next.shift()));
      } else {
        for (let i = 0; i > steps; i -= 1) next.unshift(relabel(next.pop()));
      }
      return next;
    });
  };

  const onPointerDown = (e) => {
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerUp = (e) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(e.clientY - start.y)) {
      e.preventDefault();
      move(dx < 0 ? 1 : -1);
    }
  };

  const current = list[centerIndex];
  if (!current) return null;

  return (
    <div
      className="stagger"
      ref={stageRef}
      style={{ height: layout.stage === 'auto' ? fitStage || undefined : layout.stage }}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          move(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          move(-1);
        }
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        swipe.current = null;
      }}
    >
      {list.map((item, index) => (
        <TestimonialCard
          key={item.key}
          item={item}
          position={index - centerIndex}
          layout={layout}
          onSelect={move}
          index={item.index}
          total={items.length}
        />
      ))}

      <div className="stagger-nav">
        <button type="button" className="stagger-btn" onClick={() => move(-1)} aria-label={`Previous ${noun}`}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <button type="button" className="stagger-btn" onClick={() => move(1)} aria-label={`Next ${noun}`}>
          <ChevronRight aria-hidden="true" />
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {current.achievement
          ? `${current.name}, ${current.business}: ${current.achievement}`
          : `${current.quote} — ${current.name}${current.role ? `, ${current.role}` : ''}${
              current.company ? `, ${current.company}` : ''
            }`}
      </p>
    </div>
  );
}
