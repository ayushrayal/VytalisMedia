import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import logoImg from '../../assets/images/logo.png';
import { CONTACT_EMAIL } from '../../config/contact';
import { FAQS, FIT_GOOD, FIT_NOT } from '../../data/faqs';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import SectionHeading from '../common/SectionHeading';

// How long the "typing" dots show before the reply lands.
const TYPING_MS = 620;

const toParagraphs = (answer) => (Array.isArray(answer) ? answer : [answer]);

/**
 * Vytalis Media's reply to one question: a chat bubble with the VM avatar.
 * The wrapper's height is measured and animated so the thread grows and
 * shrinks smoothly as replies appear and disappear.
 */
function Reply({ faq, active, typing, panelId, triggerId }) {
  const innerRef = useRef(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner) return undefined;
    if (!active) {
      setHeight(0);
      return undefined;
    }
    const measure = () => setHeight(inner.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [active, typing]);

  const paragraphs = toParagraphs(faq.answer);

  return (
    <div
      id={panelId}
      className="faq-reply"
      style={{ height }}
      role="region"
      aria-labelledby={triggerId}
      aria-hidden={!active}
      inert={!active}
    >
      <div ref={innerRef} className="faq-reply-inner">
        <div key={typing ? 'typing' : 'answer'} className={`faq-bubble${typing ? ' is-typing' : ''}`}>
          {typing ? (
            <>
              <span className="faq-typing" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="sr-only">{paragraphs.join(' ')}</span>
            </>
          ) : (
            paragraphs.map((text) => <p key={text}>{text}</p>)
          )}
        </div>
        <span className="faq-avatar" aria-hidden="true">
          <img src={logoImg} alt="" width="40" height="40" />
        </span>
      </div>
    </div>
  );
}

/**
 * Qualification fit comparison + conversation-style FAQ.
 *
 * Questions read like the visitor's messages. Selecting one outlines it and
 * Vytalis Media "replies": typing dots, then the answer bubble beside the VM
 * avatar. The first answer starts open; the previous reply folds away as the
 * next arrives, and clicking an open question closes it. Content comes from
 * `FAQS` in src/data/faqs.js.
 */
export default function FAQ() {
  const reducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState(FAQS[0]?.id ?? null);
  const [typing, setTyping] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const select = (id) => {
    window.clearTimeout(timerRef.current);
    // Clicking the open question folds it away.
    if (id === activeId) {
      setActiveId(null);
      setTyping(false);
      return;
    }
    setActiveId(id);
    if (reducedMotion) {
      setTyping(false);
      return;
    }
    setTyping(true);
    timerRef.current = window.setTimeout(() => setTyping(false), TYPING_MS);
  };

  return (
    <section className="section light-section pad faq-section" id="faq">
      <SectionHeading eyebrow="FAQ" title="Before you" emphasis="book a call." />

      <div className="fit-grid rv">
        <div className="fit-card fit-good">
          <h3>Good fit if…</h3>
          <ul>
            {FIT_GOOD.map((item) => (
              <li key={item}>
                <span className="fit-mark" aria-hidden="true">
                  <svg viewBox="0 0 16 16" width="16" height="16">
                    <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="fit-card fit-not">
          <h3>Not for you if…</h3>
          <ul>
            {FIT_NOT.map((item) => (
              <li key={item}>
                <span className="fit-mark" aria-hidden="true">
                  <svg viewBox="0 0 16 16" width="16" height="16">
                    <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="faq-chat">
        <div className="faq-chat-intro rv">
          <h3>Common questions</h3>
          <p>
            Don’t see yours? Email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </div>

        <div className="faq-thread rv">
          {FAQS.map((faq) => {
            const active = faq.id === activeId;
            const panelId = `faq-panel-${faq.id}`;
            const triggerId = `faq-trigger-${faq.id}`;
            return (
              <div key={faq.id} className={`faq-turn${active ? ' is-active' : ''}`}>
                <button
                  id={triggerId}
                  type="button"
                  className="faq-question"
                  aria-expanded={active}
                  aria-controls={panelId}
                  onClick={() => select(faq.id)}
                >
                  {faq.question}
                </button>
                <Reply
                  faq={faq}
                  active={active}
                  typing={active && typing}
                  panelId={panelId}
                  triggerId={triggerId}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
