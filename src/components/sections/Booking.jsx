import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Calendar, Check, Instagram, Linkedin, LoaderCircle, Mail } from 'lucide-react';
import SelectMenu from '../common/SelectMenu';
import {
  CALENDLY_CONFIG,
  CONTACT_EMAIL,
  CONTACT_GOALS,
  FORM_CONFIG,
  SOCIAL_LINKS,
} from '../../config/contact';

const HAS_CALENDLY = Boolean(CALENDLY_CONFIG.url);
const CALENDLY_SCRIPT = 'https://assets.calendly.com/assets/external/widget.js';
// A person can't fill in four fields this fast; bots usually do.
const MIN_FILL_MS = 2500;

const EMPTY = { name: '', email: '', whatsapp: '', website: '', goal: '', details: '' };

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  const digits = values.whatsapp.replace(/[\s()-]/g, '');
  if (!digits) errors.whatsapp = 'Please enter your WhatsApp number.';
  else if (!/^\+?\d{8,15}$/.test(digits)) {
    errors.whatsapp = 'Enter a valid number, with country code (e.g. +91 98765 43210).';
  }
  const site = values.website.trim();
  if (site && !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(site)) {
    errors.website = 'Enter a valid website, e.g. yourbrand.com.';
  }
  if (!values.goal) errors.goal = 'Please choose what you need help with.';
  return errors;
}

let calendlyPromise = null;
function loadCalendly() {
  if (window.Calendly) return Promise.resolve(window.Calendly);
  if (!calendlyPromise) {
    calendlyPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = CALENDLY_SCRIPT;
      script.async = true;
      script.onload = () => (window.Calendly ? resolve(window.Calendly) : reject(new Error('Calendly unavailable')));
      script.onerror = () => {
        calendlyPromise = null;
        reject(new Error('Calendly failed to load'));
      };
      document.head.appendChild(script);
    });
  }
  return calendlyPromise;
}

function calendlyUrl() {
  const url = new URL(CALENDLY_CONFIG.url);
  const { colors } = CALENDLY_CONFIG;
  url.searchParams.set('hide_gdpr_banner', '1');
  url.searchParams.set('primary_color', colors.primary);
  url.searchParams.set('text_color', colors.text);
  url.searchParams.set('background_color', colors.background);
  return url.toString();
}

/** One labelled input with its inline error message. */
function Field({ id, label, optional, error, children, wide }) {
  return (
    <div className={`contact-field${wide ? ' is-wide' : ''}${error ? ' has-error' : ''}`}>
      <label htmlFor={id} id={`${id}-label`}>
        {label}
        {optional ? <span className="contact-optional"> (optional)</span> : <span aria-hidden="true">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="contact-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Contact & strategy-call section: "Ready? Let's talk." with direct contact
 * links on the left, and on the right a form whose details are emailed via
 * FormSubmit — or, when a Calendly event is configured, carried straight into
 * Calendly so the visitor can book a real, available slot. All contact details
 * and integration settings live in src/config/contact.js.
 */
export default function Booking() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error | scheduling | booked
  const [serverMessage, setServerMessage] = useState('');
  const honeypotRef = useRef(null);
  const startedRef = useRef(Date.now());
  const calendlyRef = useRef(null);
  const cardRef = useRef(null);

  const update = (key, value) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (touched) setErrors(validate(next));
  };
  const set = (key) => (e) => update(key, e.target.value);

  const describedBy = (key) => (errors[key] ? `contact-${key}-error` : undefined);

  const checkForm = () => {
    setTouched(true);
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`contact-${first}`)?.focus();
      return false;
    }
    return true;
  };

  const sendDetails = async (event) => {
    event?.preventDefault();
    if (status === 'sending' || !checkForm()) return;

    // Spam traps: hidden field filled, or submitted impossibly fast.
    if (honeypotRef.current?.value || Date.now() - startedRef.current < MIN_FILL_MS) {
      setStatus('sent');
      return;
    }

    setStatus('sending');
    setServerMessage('');
    try {
      const response = await fetch(FORM_CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          Name: values.name.trim(),
          Email: values.email.trim(),
          WhatsApp: values.whatsapp.trim(),
          Website: values.website.trim() || 'Not provided',
          'Main goal': values.goal,
          'Project details': values.details.trim() || 'Not provided',
          _subject: `${FORM_CONFIG.subject}: ${values.name.trim()}`,
          _replyto: values.email.trim(),
          _template: 'table',
          _captcha: 'false',
          _honey: '',
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && (data.success === true || data.success === 'true')) {
        setStatus('sent');
      } else {
        setServerMessage(data.message || '');
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  const startScheduling = () => {
    if (!checkForm()) return;
    setStatus('scheduling');
  };

  // Mount the Calendly inline widget, prefilled with the form's answers.
  useEffect(() => {
    if (status !== 'scheduling') return undefined;
    let cancelled = false;
    loadCalendly()
      .then((Calendly) => {
        if (cancelled || !calendlyRef.current) return;
        calendlyRef.current.innerHTML = '';
        Calendly.initInlineWidget({
          url: calendlyUrl(),
          parentElement: calendlyRef.current,
          prefill: {
            name: values.name.trim(),
            email: values.email.trim(),
            customAnswers: {
              a1: values.whatsapp.trim(),
              a2: values.website.trim(),
              a3: values.goal,
              a4: values.details.trim(),
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    const onMessage = (e) => {
      if (e.origin === 'https://calendly.com' && e.data?.event === 'calendly.event_scheduled') {
        setStatus('booked');
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      cancelled = true;
      window.removeEventListener('message', onMessage);
    };
    // Values are read once when the widget opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // Keep the result in view when the card changes state.
  useEffect(() => {
    if (status === 'sent' || status === 'booked' || status === 'scheduling') {
      cardRef.current?.focus({ preventScroll: true });
    }
  }, [status]);

  const reset = () => {
    setValues(EMPTY);
    setErrors({});
    setTouched(false);
    startedRef.current = Date.now();
    setStatus('idle');
  };

  const firstName = values.name.trim().split(/\s+/)[0];
  const showForm = status === 'idle' || status === 'sending' || status === 'error';

  return (
    <section className="section contact-section pad" id="book">
      <div className="contact-panel rv" data-sticky-cta-hide>
        <div className="contact-intro">
          <div>
            <h2 className="contact-title">
              Ready? <em>Let’s talk.</em>
            </h2>
            <div className="contact-reach">
              <ul className="contact-socials" aria-label="Vytalis Media elsewhere">
                <li>
                  <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <Instagram aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                    <Linkedin aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a href={`mailto:${CONTACT_EMAIL}`} aria-label={`Email ${CONTACT_EMAIL}`}>
                    <Mail aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="contact-card" ref={cardRef} tabIndex={-1} aria-live="polite">
          {showForm ? (
            <form className="contact-form" onSubmit={HAS_CALENDLY ? (e) => { e.preventDefault(); startScheduling(); } : sendDetails} noValidate>
              <h3 className="contact-card-title">
                {HAS_CALENDLY ? 'Tell us about you, then pick a time' : 'Leave your details and we’ll get back to you'}
              </h3>

              <div className="contact-fields">
                <Field id="contact-name" label="Full name" error={errors.name}>
                  <input
                    id="contact-name"
                    type="text"
                    autoComplete="name"
                    value={values.name}
                    onChange={set('name')}
                    aria-invalid={Boolean(errors.name) || undefined}
                    aria-describedby={describedBy('name')}
                    required
                  />
                </Field>
                <Field id="contact-email" label="Email" error={errors.email}>
                  <input
                    id="contact-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={set('email')}
                    aria-invalid={Boolean(errors.email) || undefined}
                    aria-describedby={describedBy('email')}
                    required
                  />
                </Field>
                <Field id="contact-whatsapp" label="WhatsApp number" error={errors.whatsapp}>
                  <input
                    id="contact-whatsapp"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+91"
                    value={values.whatsapp}
                    onChange={set('whatsapp')}
                    aria-invalid={Boolean(errors.whatsapp) || undefined}
                    aria-describedby={describedBy('whatsapp')}
                    required
                  />
                </Field>
                <Field id="contact-website" label="Website" optional error={errors.website}>
                  <input
                    id="contact-website"
                    type="text"
                    inputMode="url"
                    autoComplete="url"
                    placeholder="yourbrand.com"
                    value={values.website}
                    onChange={set('website')}
                    aria-invalid={Boolean(errors.website) || undefined}
                    aria-describedby={describedBy('website')}
                  />
                </Field>
                <Field id="contact-goal" label="What do you need help with?" error={errors.goal} wide>
                  <SelectMenu
                    id="contact-goal"
                    value={values.goal}
                    options={CONTACT_GOALS}
                    placeholder="Choose one"
                    onChange={(goal) => update('goal', goal)}
                    invalid={Boolean(errors.goal)}
                    describedBy={describedBy('goal')}
                    labelledBy="contact-goal-label"
                  />
                </Field>
                <Field id="contact-details" label="Project details" optional wide>
                  <textarea
                    id="contact-details"
                    rows={3}
                    placeholder="Current ad spend, what you sell, what’s not working…"
                    value={values.details}
                    onChange={set('details')}
                  />
                </Field>
              </div>

              {/* Honeypot: invisible to people, tempting to bots. */}
              <div className="contact-trap" aria-hidden="true">
                <label htmlFor="contact-company-site">Leave this empty</label>
                <input id="contact-company-site" ref={honeypotRef} type="text" tabIndex={-1} autoComplete="off" />
              </div>

              {status === 'error' ? (
                <p className="contact-alert" role="alert">
                  {serverMessage && /activat/i.test(serverMessage)
                    ? 'The form isn’t active yet. Please email us directly at '
                    : 'We couldn’t send that. Check your connection and try again, or email us at '}
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                </p>
              ) : null}

              {HAS_CALENDLY ? (
                <div className="contact-actions">
                  <button type="submit" className="contact-submit">
                    <Calendar aria-hidden="true" />
                    Choose a call time
                  </button>
                  <button type="button" className="contact-secondary" onClick={sendDetails} disabled={status === 'sending'}>
                    {status === 'sending' ? 'Sending…' : 'Or just send the details'}
                  </button>
                </div>
              ) : (
                <button type="submit" className="contact-submit" disabled={status === 'sending'} aria-busy={status === 'sending'}>
                  {status === 'sending' ? (
                    <>
                      <LoaderCircle className="contact-spin" aria-hidden="true" />
                      Sending…
                    </>
                  ) : (
                    <>
                      Send details
                      <ArrowRight aria-hidden="true" />
                    </>
                  )}
                </button>
              )}
            </form>
          ) : null}

          {status === 'scheduling' ? (
            <div className="contact-schedule">
              <div className="contact-schedule-head">
                <h3 className="contact-card-title">Pick a time</h3>
                <button type="button" className="contact-back" onClick={() => setStatus('idle')}>
                  Edit details
                </button>
              </div>
              <p className="contact-note">
                Times are live from our calendar, shown in your time zone. Our slots run on {CALENDLY_CONFIG.timezoneLabel} ({CALENDLY_CONFIG.timezone}).
              </p>
              <div className="contact-calendly" ref={calendlyRef}>
                <p className="contact-note">Loading available times…</p>
              </div>
            </div>
          ) : null}

          {status === 'sent' || status === 'booked' ? (
            <div className="contact-done">
              <span className="contact-done-icon" aria-hidden="true">
                <Check />
              </span>
              <h3 className="contact-card-title">
                {status === 'booked' ? 'You’re booked in' : `Thanks${firstName ? `, ${firstName}` : ''}. We’ve got your details.`}
              </h3>
              <p>
                {status === 'booked'
                  ? `Calendly has sent the confirmation to ${values.email.trim()}. See you on the call.`
                  : `We’ll reply to ${values.email.trim() || 'you'} or on WhatsApp. If it’s urgent, email ${CONTACT_EMAIL}.`}
              </p>
              <button type="button" className="contact-back" onClick={reset}>
                Send another enquiry
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
