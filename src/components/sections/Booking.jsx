import { useMemo, useState } from 'react';
import {
  BOOKING_GOALS,
  BOOKING_PROVIDER_CONFIG,
  BOOKING_TIME_SLOTS,
} from '../../data/booking';
import Button from '../common/Button';
import SectionHeading from '../common/SectionHeading';

/**
 * Interactive discovery & scheduling interface.
 * Prepared for Calendly / Cal.com integration without fabricated confirmations.
 */
export default function Booking() {
  const upcomingDates = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 4 }, (_, index) => {
      const date = new Date(now.getTime() + (index + 1) * 86400000);
      return {
        iso: date.toISOString().split('T')[0],
        label: date.toLocaleDateString('en-IN', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        }),
      };
    });
  }, []);

  const [selectedGoalKey, setSelectedGoalKey] = useState(null);
  const [selectedDateIso, setSelectedDateIso] = useState(upcomingDates[0]?.iso || '');
  const [selectedSlot, setSelectedSlot] = useState(BOOKING_TIME_SLOTS[2]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRequest, setSubmittedRequest] = useState(null);

  const selectedGoal = useMemo(
    () => BOOKING_GOALS.find((goal) => goal.key === selectedGoalKey) || null,
    [selectedGoalKey]
  );

  const selectedDateLabel = useMemo(
    () =>
      upcomingDates.find((d) => d.iso === selectedDateIso)?.label ||
      upcomingDates[0]?.label,
    [upcomingDates, selectedDateIso]
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setErrorMsg('Please enter a valid work email address.');
      return;
    }

    if (
      BOOKING_PROVIDER_CONFIG.provider !== 'pending' &&
      BOOKING_PROVIDER_CONFIG.schedulingUrl
    ) {
      window.open(BOOKING_PROVIDER_CONFIG.schedulingUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setSubmittedRequest({
      goal: selectedGoal ? selectedGoal.label : 'General strategy audit',
      date: selectedDateLabel,
      slot: selectedSlot,
      name: name.trim(),
      email: email.trim(),
      websiteUrl: websiteUrl.trim(),
    });
  };

  return (
    <section className="section pad booking-section" id="book">
      <SectionHeading
        eyebrow="Start here"
        title="Find your fix."
        emphasis="Book in 20 seconds."
      />

      <div className="tool-grid rv">
        <div className="panel">
          <b className="d booking-heading">What’s your main goal?</b>
          <div role="radiogroup" aria-label="Select your main growth goal">
            {BOOKING_GOALS.map((goal) => {
              const isSelected = selectedGoalKey === goal.key;
              return (
                <button
                  key={goal.key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`goal-option${isSelected ? ' selected' : ''}`}
                  onClick={() => setSelectedGoalKey(goal.key)}
                >
                  {goal.label}
                </button>
              );
            })}
          </div>

          <div className="panel dark rec-box" aria-live="polite">
            <span className="roi-kicker">RECOMMENDED FOR YOU</span>
            <ul className="rec-list">
              {selectedGoal ? (
                selectedGoal.recommendations.map((item, idx) => (
                  <li key={item} style={{ animationDelay: `${idx * 0.08}s` }}>
                    {item}
                  </li>
                ))
              ) : (
                <li className="empty">Pick a goal to see your recommended scope.</li>
              )}
            </ul>
          </div>
        </div>

        <form className="panel" onSubmit={handleSubmit} noValidate>
          <b className="d booking-heading">Pick a preferred time</b>

          <div className="pill-row" role="group" aria-label="Select preferred date">
            {upcomingDates.map((d) => (
              <button
                key={d.iso}
                type="button"
                className={`pill${selectedDateIso === d.iso ? ' selected' : ''}`}
                aria-pressed={selectedDateIso === d.iso}
                onClick={() => setSelectedDateIso(d.iso)}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="pill-row" role="group" aria-label="Select preferred time slot">
            {BOOKING_TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                className={`pill${selectedSlot === slot ? ' selected' : ''}`}
                aria-pressed={selectedSlot === slot}
                onClick={() => setSelectedSlot(slot)}
              >
                {slot}
              </button>
            ))}
          </div>

          <div className="booking-form-fields">
            <label className="sr-only" htmlFor="booking-name">
              Your name
            </label>
            <input
              id="booking-name"
              className="booking-input"
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label className="sr-only" htmlFor="booking-email">
              Work email
            </label>
            <input
              id="booking-email"
              className="booking-input"
              type="email"
              placeholder="Work email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label className="sr-only" htmlFor="booking-url">
              Website URL
            </label>
            <input
              id="booking-url"
              className="booking-input"
              type="url"
              placeholder="Website URL (e.g. https://yourbrand.com)"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
            />
          </div>

          {errorMsg ? (
            <p className="booking-error" role="alert">
              {errorMsg}
            </p>
          ) : null}

          <p style={{ marginTop: 18 }}>
            <Button variant="k" type="submit">
              Preview booking summary →
            </Button>
          </p>

          {submittedRequest ? (
            <div className="booking-status-card" role="status" aria-live="polite">
              <strong>Booking interface awaiting scheduler integration</strong>
              <span>
                Captured preferences for {submittedRequest.name} ({submittedRequest.email}):{' '}
                {submittedRequest.date} at {submittedRequest.slot} ({BOOKING_PROVIDER_CONFIG.timezone})
                {' · '}Focus: {submittedRequest.goal}.
              </span>
              <span>
                No calendar invite has been sent automatically. Connect Calendly or Cal.com in{' '}
                <code>src/data/booking.js</code> to enable live scheduling, or write directly to{' '}
                <a href="mailto:hello@vytalismedia.com">hello@vytalismedia.com</a>.
              </span>
            </div>
          ) : null}

          <p className="disclaimer-note">
            Scheduling interface ready for Calendly / Cal.com integration ({BOOKING_PROVIDER_CONFIG.timezone}).
          </p>
        </form>
      </div>
    </section>
  );
}
