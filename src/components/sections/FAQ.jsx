import { useState } from 'react';
import { FAQS, FIT_GOOD, FIT_NOT } from '../../data/faqs';
import SectionHeading from '../common/SectionHeading';

/**
 * Qualification fit comparison + accessible FAQ accordion.
 */
export default function FAQ() {
  const [openId, setOpenId] = useState(FAQS[0]?.id || null);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="section light-section pad" id="faq">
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
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="fit-card fit-not">
          <h3>Not for you if…</h3>
          <ul>
            {FIT_NOT.map((item) => (
              <li key={item}>{item}</li>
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
                <span className="faq-icon" aria-hidden="true">
                  +
                </span>
              </button>
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className="faq-panel"
                style={{
                  maxHeight: isOpen ? '260px' : '0px',
                  opacity: isOpen ? 1 : 0,
                }}
              >
                <p>{faq.answer}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
