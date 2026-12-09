import { useState } from 'react';
import { FAQS, FIT_GOOD, FIT_NOT } from '../../data/faqs';
import SectionHeading from '../common/SectionHeading';

/**
 * Qualification fit comparison + accessible FAQ accordion. Answers open to their
 * natural height (CSS grid-row transition), one at a time.
 */
export default function FAQ() {
  const [openId, setOpenId] = useState(FAQS[0]?.id || null);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="section light-section pad faq-section" id="faq">
      <SectionHeading
        eyebrow="Good to know"
        title="Fit, then"
        emphasis="FAQ."
        headingStyle={{ marginBottom: 20 }}
      />

      <div className="fit-grid rv">
        <div className="fit-card fit-good">
          <h3>Good fit if…</h3>
          <ul>
            {FIT_GOOD.map((item) => (
              <li key={item}>
                <span className="fit-mark" aria-hidden="true">
                  ✓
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
                  ✕
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="faq-list">
        {FAQS.map((faq) => {
          const isOpen = openId === faq.id;
          const panelId = `faq-panel-${faq.id}`;
          const triggerId = `faq-trigger-${faq.id}`;

          return (
            <div
              key={faq.id}
              className={`faq-item${isOpen ? ' open' : ''}`}
            >
              <button
                id={triggerId}
                type="button"
                className="faq-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(faq.id)}
              >
                <span>{faq.question}</span>
                <span className="faq-icon" aria-hidden="true" />
              </button>
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className="faq-panel"
                aria-hidden={!isOpen}
                inert={!isOpen}
              >
                <div className="faq-panel-inner">
                  <p>{faq.answer}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
