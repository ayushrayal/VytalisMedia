import { useMemo, useState } from 'react';
import {
  BOOKING_GOALS,
  BOOKING_PROVIDER_CONFIG,
  BOOKING_TIME_SLOTS,
} from '../../data/booking';
import Button from '../common/Button';
import SectionHeading from '../common/SectionHeading';

/** Pre-filled email carrying the visitor's booking request. */
function requestMailto(request) {
  const lines = [
    `Name: ${request.name}`,
    `Email: ${request.email}`,
    request.websiteUrl ? `Website: ${request.websiteUrl}` : null,
    `Goal: ${request.goal}`,
    `Preferred time: ${request.date} at ${request.slot}, ${BOOKING_PROVIDER_CONFIG.timezone}`,
  ].filter(Boolean);
  const subject = `Strategy call request: ${request.name}`;
  return `mailto:hello@vytalismedia.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * Interactive discovery & scheduling interface: goal → recommended scope, then a
 * preferred slot and contact details. Prepared for Calendly / Cal.com integration;
 * until one is connected it only previews a summary (no fabricated confirmation).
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
        weekday: date.toLocaleDateString('en-IN', { weekday: 'short' }),
        dayMonth: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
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
  const [errorField, setErrorField] = useState(null);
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

  const clearError = () => {
    setErrorMsg('');
    setErrorField(null);
  };

  const fieldError = errorMsg ? (
    <p id="booking-error" className="booking-error" role="alert">
      {errorMsg}
    </p>
  ) : null;

  const handleSubmit = (event) => {
    event.preventDefault();
    setErrorMsg('');
    setErrorField(null);

    if (!name.trim()) {
      setErrorMsg('Please enter your name.');
      setErrorField('name');
      document.getElementById('booking-name')?.focus();
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setErrorMsg('Please enter a valid work email address.');
      setErrorField('email');
      document.getElementById('booking-email')?.focus();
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
        emphasis="Then book a call."
      />

      <div className="booking-grid rv" data-sticky-cta-hide>
        <div className="booking-panel booking-panel-goal">
          <span className="booking-step" aria-hidden="true">01</span>
          <b className="d booking-heading">What’s your main goal?</b>
          <div className="goal-list" role="radiogroup" aria-label="Select your main growth goal">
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
                  <span className="goal-radio" aria-hidden="true" />
                  <span>{goal.label}</span>
                </button>
              );
            })}
          </div>

          <div className="rec-box" aria-live="polite">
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

        <form className="booking-panel booking-panel-form" onSubmit={handleSubmit} noValidate>
          <span className="booking-step" aria-hidden="true">02</span>
          <b className="d booking-heading">Pick a preferred time</b>

          <span className="booking-field-label" aria-hidden="true">
            Date
          </span>
          <div className="pill-row date-row" role="group" aria-label="Select preferred date">
            {upcomingDates.map((d) => (
              <button
                key={d.iso}
                type="button"
                className={`pill date-pill${selectedDateIso === d.iso ? ' selected' : ''}`}
                aria-pressed={selectedDateIso === d.iso}
                aria-label={d.label}
                onClick={() => setSelectedDateIso(d.iso)}
              >
                <small aria-hidden="true">{d.weekday}</small>
                <span aria-hidden="true">{d.dayMonth}</span>
              </button>
            ))}
          </div>

          <span className="booking-field-label" aria-hidden="true">
            Time · {BOOKING_PROVIDER_CONFIG.timezone}
          </span>
          <div className="pill-row time-row" role="group" aria-label="Select preferred time slot">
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
            <div className="booking-field">
              <label className="booking-field-label" htmlFor="booking-name">
                Your name
              </label>
              <input
                id="booking-name"
                className="booking-input"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorField === 'name') clearError();
                }}
                aria-invalid={errorField === 'name' || undefined}
                aria-describedby={errorField === 'name' ? 'booking-error' : undefined}
                required
              />
              {errorField === 'name' ? fieldError : null}
            </div>

            <div className="booking-field">
              <label className="booking-field-label" htmlFor="booking-email">
                Work email
              </label>
              <input
                id="booking-email"
                className="booking-input"
                type="email"
                placeholder="you@company.com"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorField === 'email') clearError();
                }}
                aria-invalid={errorField === 'email' || undefined}
                aria-describedby={errorField === 'email' ? 'booking-error' : undefined}
                required
              />
              {errorField === 'email' ? fieldError : null}
            </div>

            <div className="booking-field booking-field-wide">
              <label className="booking-field-label" htmlFor="booking-url">
                Website <span className="booking-optional">(optional)</span>
              </label>
              <input
                id="booking-url"
                className="booking-input"
                type="url"
                placeholder="yourbrand.com"
                autoComplete="url"
                inputMode="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
              />
            </div>
          </div>

          <Button variant="k" type="submit" className="booking-submit">
            Review my request
          </Button>

          {submittedRequest ? (
            <div className="booking-status-card" role="status" aria-live="polite">
              <strong>Your request</strong>
              <span>
                {submittedRequest.date} at {submittedRequest.slot}, {BOOKING_PROVIDER_CONFIG.timezone}.
                Focused on {submittedRequest.goal.toLowerCase()}.
              </span>
              <span>
                Nothing has been sent yet. Email it to us and we’ll confirm the slot with you.
              </span>
              <a className="booking-status-send" href={requestMailto(submittedRequest)}>
                Email this request to hello@vytalismedia.com
              </a>
            </div>
          ) : null}

          <p className="disclaimer-note">Times are shown in {BOOKING_PROVIDER_CONFIG.timezone}.</p>
        </form>
      </div>
    </section>
  );
}
