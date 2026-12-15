import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { business, contactCopy, seo } from '../content/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { trackEvent } from '../lib/analytics';
import { TrackedLink } from '../components/TrackedLink';
import {
  getCurrentDayKey,
  getOpenStatus,
  getWeeklyScheduleRows,
} from '../utils/hours';

interface InquiryErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function countDigits(value: string): number {
  return value.replace(/\D/g, '').length;
}

export function ContactPage() {
  useDocumentMeta({
    title: seo.routes.contact.title,
    description: seo.routes.contact.description,
  });

  const [now, setNow] = useState(() => new Date());

  // Inquiry form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState(contactCopy.form.topics[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [statusAnnouncement, setStatusAnnouncement] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const submitTimerRef = useRef<number | null>(null);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 60_000);
    return () => {
      window.clearInterval(intervalId);
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const todayKey = getCurrentDayKey(now, business.timezone);
  const aestheticStatus = getOpenStatus(
    business.hours.aesthetic,
    now,
    business.timezone,
    { variant: 'detailed' }
  );
  const medicalStatus = getOpenStatus(
    business.hours.medical,
    now,
    business.timezone,
    { variant: 'detailed' }
  );
  const aestheticWeek = getWeeklyScheduleRows(business.hours.aesthetic);
  const medicalWeek = getWeeklyScheduleRows(business.hours.medical);

  const handleInquirySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || isSubmittingRef.current) return;

    const nextErrors: InquiryErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Enter your name.';
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (phone.trim() && countDigits(phone) !== 10) {
      nextErrors.phone = 'Enter a phone number with 10 digits, or leave it blank.';
    }
    if (!message.trim()) {
      nextErrors.message = 'Enter a short message.';
    } else if (message.length > contactCopy.form.maxMessageLength) {
      nextErrors.message = `Keep your message under ${contactCopy.form.maxMessageLength} characters.`;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatusAnnouncement(Object.values(nextErrors).join(' '));
      const firstInvalidId = nextErrors.name
        ? 'inquiry-name'
        : nextErrors.email
          ? 'inquiry-email'
          : nextErrors.phone
            ? 'inquiry-phone'
            : nextErrors.message
              ? 'inquiry-message'
              : null;
      if (firstInvalidId) {
        document.getElementById(firstInvalidId)?.focus();
      }
      return;
    }

    setStatusAnnouncement('');
    isSubmittingRef.current = true;
    setIsSubmitting(true);

    // TODO: connect to approved inbox/CRM
    submitTimerRef.current = window.setTimeout(() => {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      setIsSubmitted(true);
      setStatusAnnouncement(contactCopy.form.successHeading);
      trackEvent('contact_form_submit', { type: 'general' });
    }, 600);
  };

  return (
    <div>
      {/* Header + 3 large tap targets — mist */}
      <section className="bg-mist py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1
              tabIndex={-1}
              className="font-serif text-[clamp(2.5rem,4.5vw,3.75rem)] font-medium leading-[1.1] tracking-[-0.02em] text-ink"
            >
              {contactCopy.heading}
            </h1>
            <p className="mt-5 max-w-[62ch] text-[18px] leading-[1.6] text-ink/85 md:text-[20px]">
              {contactCopy.intro}
            </p>
          </div>

          {/* Three large tap targets in a row */}
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <TrackedLink
              trackingType="phone"
              phoneLine="guest_relations"
              href={business.phones.guestRelationsHref}
              className="flex min-h-[104px] items-start gap-4 rounded-[16px] border border-ink/10 bg-pearl p-6 transition-colors duration-150 hover:border-tide/50"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-seaglass/45 text-tide"
              >
                <Phone className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] text-ink/75">
                  {contactCopy.quickActions.callLabel}
                </span>
                <span className="mt-1 block text-[19px] font-semibold tabular-nums text-tide">
                  {business.phones.guestRelations}
                </span>
              </span>
            </TrackedLink>

            <TrackedLink
              trackingType="email"
              href={`mailto:${business.email}`}
              className="flex min-h-[104px] items-start gap-4 rounded-[16px] border border-ink/10 bg-pearl p-6 transition-colors duration-150 hover:border-tide/50"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-seaglass/45 text-tide"
              >
                <Mail className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] text-ink/75">
                  {contactCopy.quickActions.emailLabel}
                </span>
                <span className="mt-1 block break-all text-[17px] font-semibold text-tide">
                  {business.email}
                </span>
              </span>
            </TrackedLink>

            <TrackedLink
              trackingType="directions"
              href={business.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[104px] items-start gap-4 rounded-[16px] border border-ink/10 bg-pearl p-6 transition-colors duration-150 hover:border-tide/50"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-seaglass/45 text-tide"
              >
                <MapPin className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] text-ink/75">
                  {contactCopy.quickActions.directionsLabel}
                </span>
                <span className="mt-1 block text-[17px] font-semibold text-tide">
                  {business.shortAddress}, {business.neighborhood}
                </span>
              </span>
            </TrackedLink>
          </div>
        </div>
      </section>

      {/* Two hours cards side by side — pearl */}
      <section className="bg-pearl py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-8 md:grid-cols-2">
            {/* Aesthetic office */}
            <div className="flex h-full flex-col justify-between rounded-[16px] border border-ink/10 bg-mist p-6">
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-serif text-[22px] font-medium tracking-[-0.01em] text-ink">
                    {contactCopy.hours.aestheticHeading}
                  </h2>
                  <p className="text-[15px] font-medium tabular-nums text-tide">
                    {aestheticStatus.text}
                  </p>
                </div>

                <dl className="mt-6 space-y-1.5">
                  {aestheticWeek.map((row) => {
                    const isToday = row.dayKey === todayKey;
                    return (
                      <div
                        key={row.dayKey}
                        className={`flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 rounded-[12px] px-3 py-2 text-[15px] sm:text-[16px] ${
                          isToday
                            ? 'bg-seaglass/45 font-semibold text-ink'
                            : 'text-ink/85'
                        }`}
                      >
                        <dt className="flex items-center gap-2">
                          <span>{row.dayName}</span>
                          {isToday && (
                            <span className="text-[13px] font-medium text-tide">
                              (Today)
                            </span>
                          )}
                        </dt>
                        <dd className="tabular-nums">{row.hoursLabel}</dd>
                      </div>
                    );
                  })}
                </dl>
              </div>

              <div className="mt-6 border-t border-ink/10 pt-5">
                <p className="text-[15px] text-ink/75">
                  Aesthetic office phone:{' '}
                  <TrackedLink
                    trackingType="phone"
                    phoneLine="aesthetic_office"
                    href={business.phones.aestheticOfficeHref}
                    className="inline-flex min-h-[44px] items-center font-semibold tabular-nums text-tide underline decoration-tide/45 underline-offset-4"
                  >
                    {business.phones.aestheticOffice}
                  </TrackedLink>
                </p>
              </div>
            </div>

            {/* Medical practice */}
            <div className="flex h-full flex-col justify-between rounded-[16px] border border-ink/10 bg-mist p-6">
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-serif text-[22px] font-medium tracking-[-0.01em] text-ink">
                    {contactCopy.hours.medicalHeading}
                  </h2>
                  <p className="text-[15px] font-medium tabular-nums text-tide">
                    {medicalStatus.text}
                  </p>
                </div>

                <dl className="mt-6 space-y-1.5">
                  {medicalWeek.map((row) => {
                    const isToday = row.dayKey === todayKey;
                    return (
                      <div
                        key={row.dayKey}
                        className={`flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 rounded-[12px] px-3 py-2 text-[15px] sm:text-[16px] ${
                          isToday
                            ? 'bg-seaglass/45 font-semibold text-ink'
                            : 'text-ink/85'
                        }`}
                      >
                        <dt className="flex items-center gap-2">
                          <span>{row.dayName}</span>
                          {isToday && (
                            <span className="text-[13px] font-medium text-tide">
                              (Today)
                            </span>
                          )}
                        </dt>
                        <dd className="tabular-nums">{row.hoursLabel}</dd>
                      </div>
                    );
                  })}
                </dl>
              </div>

              <div className="mt-6 border-t border-ink/10 pt-5">
                <p className="text-[15px] text-ink/75">
                  Medical practice phone:{' '}
                  <TrackedLink
                    trackingType="phone"
                    phoneLine="medical_office"
                    href={business.phones.medicalOfficeHref}
                    className="inline-flex min-h-[44px] items-center font-semibold tabular-nums text-tide underline decoration-tide/45 underline-offset-4"
                  >
                    {business.phones.medicalOffice}
                  </TrackedLink>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Static styled map block (no embedded iframe) — mist */}
      <section className="bg-mist py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[28px] border border-ink/10 bg-seaglass/30 p-8 sm:p-12">
            {/* Subtle architectural street-grid line motif */}
            <svg
              aria-hidden="true"
              viewBox="0 0 800 320"
              className="pointer-events-none absolute inset-0 h-full w-full text-tide/15"
              preserveAspectRatio="xMidYMid slice"
              fill="none"
            >
              <line x1="0" y1="80" x2="800" y2="80" stroke="currentColor" strokeWidth="1.5" />
              <line x1="0" y1="160" x2="800" y2="160" stroke="currentColor" strokeWidth="2" />
              <line x1="0" y1="240" x2="800" y2="240" stroke="currentColor" strokeWidth="1.5" />
              <line x1="160" y1="0" x2="160" y2="320" stroke="currentColor" strokeWidth="1.5" />
              <line x1="360" y1="0" x2="360" y2="320" stroke="currentColor" strokeWidth="2.5" />
              <line x1="560" y1="0" x2="560" y2="320" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="560" cy="160" r="36" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="560" cy="160" r="8" fill="currentColor" />
            </svg>

            <div className="relative max-w-xl rounded-[16px] border border-ink/10 bg-pearl p-6 sm:p-8">
              <h2 className="font-serif text-[26px] font-medium text-ink sm:text-[28px]">
                {contactCopy.map.heading}
              </h2>
              <p className="mt-2 text-[17px] leading-[1.6] text-ink/85">
                {business.address}
              </p>
              <div className="mt-6">
                <TrackedLink
                  trackingType="directions"
                  href={business.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-tide bg-pearl px-6 text-[16px] font-semibold text-tide transition-colors duration-150 hover:bg-mist"
                >
                  <span>{contactCopy.map.buttonLabel}</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </TrackedLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* General inquiry form + privacy note beside it — pearl */}
      <section className="bg-pearl py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Form */}
            <div className="lg:col-span-8">
              <h2 className="font-serif text-[28px] font-medium tracking-[-0.01em] text-ink sm:text-[35px]">
                {contactCopy.form.heading}
              </h2>

              <div className="sr-only" aria-live="polite">
                {statusAnnouncement}
              </div>

              {isSubmitted ? (
                <div
                  aria-live="polite"
                  className="mt-8 rounded-[16px] border border-ink/10 bg-mist p-6"
                >
                  <h3 className="font-serif text-[22px] font-medium text-ink">
                    {contactCopy.form.successHeading}
                  </h3>
                  <p className="mt-2 max-w-[62ch] text-[17px] leading-[1.6] text-ink/85">
                    {contactCopy.form.successBody}
                  </p>
                  <p className="mt-3 text-[14px] text-ink/70">
                    {contactCopy.form.demoNote}
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleInquirySubmit}
                  noValidate
                  className="mt-8 space-y-5"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inquiry-name"
                        className="block text-[15px] font-medium text-ink"
                      >
                        {contactCopy.form.nameLabel}
                      </label>
                      <input
                        id="inquiry-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        aria-required="true"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={
                          errors.name ? 'inquiry-name-error' : undefined
                        }
                        className="mt-1.5 h-[48px] w-full rounded-[16px] border border-ink/15 bg-mist px-4 text-[16px] text-ink"
                      />
                      {errors.name && (
                        <p
                          id="inquiry-name-error"
                          className="mt-1.5 text-[14px] font-medium text-rose"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-email"
                        className="block text-[15px] font-medium text-ink"
                      >
                        {contactCopy.form.emailLabel}
                      </label>
                      <input
                        id="inquiry-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        aria-required="true"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? 'inquiry-email-error' : undefined
                        }
                        className="mt-1.5 h-[48px] w-full rounded-[16px] border border-ink/15 bg-mist px-4 text-[16px] text-ink"
                      />
                      {errors.email && (
                        <p
                          id="inquiry-email-error"
                          className="mt-1.5 text-[14px] font-medium text-rose"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inquiry-phone"
                        className="block text-[15px] font-medium text-ink"
                      >
                        {contactCopy.form.phoneLabel}
                      </label>
                      <input
                        id="inquiry-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={
                          errors.phone ? 'inquiry-phone-error' : undefined
                        }
                        className="mt-1.5 h-[48px] w-full rounded-[16px] border border-ink/15 bg-mist px-4 text-[16px] tabular-nums text-ink"
                      />
                      {errors.phone && (
                        <p
                          id="inquiry-phone-error"
                          className="mt-1.5 text-[14px] font-medium text-rose"
                        >
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-topic"
                        className="block text-[15px] font-medium text-ink"
                      >
                        {contactCopy.form.topicLabel}
                      </label>
                      <select
                        id="inquiry-topic"
                        name="topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="mt-1.5 h-[48px] w-full rounded-[16px] border border-ink/15 bg-mist px-4 text-[16px] text-ink"
                      >
                        {contactCopy.form.topics.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <label
                        htmlFor="inquiry-message"
                        className="block text-[15px] font-medium text-ink"
                      >
                        {contactCopy.form.messageLabel}
                      </label>
                      <span
                        aria-live="polite"
                        className="text-[14px] tabular-nums text-ink/70"
                      >
                        {message.length} / {contactCopy.form.maxMessageLength}
                      </span>
                    </div>
                    <textarea
                      id="inquiry-message"
                      name="message"
                      rows={5}
                      maxLength={contactCopy.form.maxMessageLength}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        setErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      aria-required="true"
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? 'inquiry-message-error' : undefined
                      }
                      className="mt-1.5 w-full rounded-[16px] border border-ink/15 bg-mist p-4 text-[16px] leading-[1.6] text-ink"
                    />
                    {errors.message && (
                      <p
                        id="inquiry-message-error"
                        className="mt-1.5 text-[14px] font-medium text-rose"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      aria-busy={isSubmitting}
                      whileTap={isSubmitting ? undefined : { scale: 0.97 }}
                      transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                      className="inline-flex h-[52px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-rose px-6 text-[16px] font-semibold text-pearl transition-[background-color,opacity] duration-150 hover:bg-rose-hover disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {isSubmitting
                        ? contactCopy.form.submittingLabel
                        : contactCopy.form.submitLabel}
                    </motion.button>
                  </div>
                </form>
              )}
            </div>

            {/* Privacy note beside the form */}
            <aside className="lg:col-span-4 lg:pt-14">
              <div className="rounded-[16px] border border-ink/10 bg-mist p-6">
                <p className="text-[16px] leading-[1.6] text-ink/85">
                  {contactCopy.form.privacyPrefix}
                  <Link
                    to="/privacy-policy"
                    className="font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                  >
                    {contactCopy.form.privacyLinkLabel}
                  </Link>
                  .
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
