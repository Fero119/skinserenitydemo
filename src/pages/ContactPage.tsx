import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Loader2, Mail, MapPin, Phone } from 'lucide-react';
import { business, seo } from '../content/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { trackEvent } from '../lib/analytics';
import { getOpenStatus, getWeeklyHourRows } from '../utils/hours';
import { TapButton } from '../components/MotionPrimitives';
import { TrackedLink } from '../components/TrackedLink';

const TOPICS = [
  'Aesthetic services',
  'Medical practice',
  'VIP membership',
  'Something else',
] as const;

type InquiryTopic = (typeof TOPICS)[number];

interface ContactFormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

const MAX_MESSAGE_LENGTH = 500;

function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

function countPhoneDigits(raw: string): number {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) {
    return 10;
  }
  return digits.length;
}

export function ContactPage() {
  useDocumentMeta(seo.contact.title, seo.contact.description);
  const prefersReducedMotion = useReducedMotion();

  const aestheticStatus = getOpenStatus(business.hours.aesthetic);
  const medicalStatus = getOpenStatus(business.hours.medical);
  const aestheticRows = getWeeklyHourRows(business.hours.aesthetic);
  const medicalRows = getWeeklyHourRows(business.hours.medical);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState<InquiryTopic>('Aesthetic services');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const submitLockRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    const nextErrors: ContactFormErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Enter your name.';
    }
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (phone.trim() && countPhoneDigits(phone) !== 10) {
      nextErrors.phone = 'Enter a phone number with 10 digits, or leave it blank.';
    }
    if (!message.trim()) {
      nextErrors.message = 'Enter your message.';
    } else if (message.length > MAX_MESSAGE_LENGTH) {
      nextErrors.message = `Keep your message under ${MAX_MESSAGE_LENGTH} characters.`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    submitLockRef.current = true;
    setIsSubmitting(true);

    // TODO: connect to approved inbox/CRM
    timerRef.current = window.setTimeout(() => {
      setIsSubmitting(false);
      submitLockRef.current = false;
      trackEvent('contact_form_submit', { type: 'general' });
      setIsSubmitted(true);
    }, 600);
  };

  return (
    <div>
      {/* Header band */}
      <section className="border-b border-linen bg-stone py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 tabIndex={-1} className="font-serif font-normal text-forest">
              Contact Skin Serenity
            </h1>
            <p className="prose-measure mt-6 text-[18px] leading-[1.7] text-charcoal">
              Call, email or visit us in Bay Ridge. Aesthetic and medical
              offices keep different hours.
            </p>
          </div>

          {/* Three large tap targets */}
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <TrackedLink
              href={business.phones.guestRelationsHref}
              location="contact_hero"
              line="guest_relations"
              className="group flex min-h-[120px] flex-col justify-between rounded-[2px] border border-linen bg-white p-6 transition-colors duration-150 hover:border-forest hover:bg-linen/30"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-serif text-[14px] tracking-[0.06em] uppercase text-forest">
                  Call guest relations
                </span>
                <Phone
                  className="h-5 w-5 text-forest"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </div>
              <span className="mt-4 font-serif text-[26px] font-normal tabular-nums text-forest underline decoration-forest/40 underline-offset-4 group-hover:decoration-forest">
                {business.phones.guestRelations}
              </span>
            </TrackedLink>

            <TrackedLink
              href={`mailto:${business.email}`}
              location="contact_hero"
              className="group flex min-h-[120px] flex-col justify-between rounded-[2px] border border-linen bg-white p-6 transition-colors duration-150 hover:border-forest hover:bg-linen/30"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-serif text-[14px] tracking-[0.06em] uppercase text-forest">
                  Email
                </span>
                <Mail
                  className="h-5 w-5 text-forest"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </div>
              <span className="mt-4 break-all font-serif text-[20px] font-normal text-forest underline decoration-forest/40 underline-offset-4 group-hover:decoration-forest">
                {business.email}
              </span>
            </TrackedLink>

            <TrackedLink
              href={business.mapsUrl}
              location="contact_hero"
              className="group flex min-h-[120px] flex-col justify-between rounded-[2px] border border-linen bg-white p-6 transition-colors duration-150 hover:border-forest hover:bg-linen/30"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-serif text-[14px] tracking-[0.06em] uppercase text-forest">
                  Get directions
                </span>
                <ArrowUpRight
                  className="h-5 w-5 text-forest"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-4">
                <span className="block font-serif text-[22px] font-normal text-forest underline decoration-forest/40 underline-offset-4 group-hover:decoration-forest">
                  9920 4th Avenue, Suite 206
                </span>
                <span className="mt-1 block text-[13px] text-charcoal/70">
                  Brooklyn, NY 11209 (opens Google Maps in a new tab)
                </span>
              </div>
            </TrackedLink>
          </div>
        </div>
      </section>

      {/* Hours & Map band */}
      <section className="border-b border-linen bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif font-normal text-forest">Office hours</h2>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {/* Aesthetic office hours card */}
            <div className="rounded-[2px] border border-linen bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-linen pb-4">
                <h3 className="font-serif text-[28px] font-normal text-forest">
                  Aesthetic office
                </h3>
                <span className="text-[14px] font-semibold text-forest">
                  {aestheticStatus}
                </span>
              </div>

              <dl className="mt-4 divide-y divide-linen/70 text-[15px]">
                {aestheticRows.map((row) => (
                  <div
                    key={row.dayKey}
                    className={`flex items-center justify-between gap-4 px-2.5 py-2.5 ${
                      row.isToday
                        ? 'bg-stone font-semibold text-forest'
                        : 'text-charcoal'
                    }`}
                  >
                    <dt className="flex items-center gap-2">
                      <span>{row.label}</span>
                      {row.isToday && (
                        <span className="text-[12px] tracking-[0.04em] uppercase text-forest">
                          (Today)
                        </span>
                      )}
                    </dt>
                    <dd className="tabular-nums text-right">
                      {row.hoursLabel}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 border-t border-linen pt-4 text-[15px] text-charcoal">
                Office phone:{' '}
                <TrackedLink
                  href={business.phones.aestheticOfficeHref}
                  location="contact_hours"
                  line="aesthetic_office"
                  className="inline-flex min-h-[44px] items-center font-semibold tabular-nums text-forest underline underline-offset-4 hover:text-forest-dark"
                >
                  {business.phones.aestheticOffice}
                </TrackedLink>
              </div>
            </div>

            {/* Medical practice hours card */}
            <div className="rounded-[2px] border border-linen bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-linen pb-4">
                <h3 className="font-serif text-[28px] font-normal text-forest">
                  Medical practice
                </h3>
                <span className="text-[14px] font-semibold text-forest">
                  {medicalStatus}
                </span>
              </div>

              <dl className="mt-4 divide-y divide-linen/70 text-[15px]">
                {medicalRows.map((row) => (
                  <div
                    key={row.dayKey}
                    className={`flex items-center justify-between gap-4 px-2.5 py-2.5 ${
                      row.isToday
                        ? 'bg-stone font-semibold text-forest'
                        : 'text-charcoal'
                    }`}
                  >
                    <dt className="flex items-center gap-2">
                      <span>{row.label}</span>
                      {row.isToday && (
                        <span className="text-[12px] tracking-[0.04em] uppercase text-forest">
                          (Today)
                        </span>
                      )}
                    </dt>
                    <dd className="tabular-nums text-right">
                      {row.hoursLabel}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 border-t border-linen pt-4 text-[15px] text-charcoal">
                Office phone:{' '}
                <TrackedLink
                  href={business.phones.medicalOfficeHref}
                  location="contact_hours"
                  line="medical_office"
                  className="inline-flex min-h-[44px] items-center font-semibold tabular-nums text-forest underline underline-offset-4 hover:text-forest-dark"
                >
                  {business.phones.medicalOffice}
                </TrackedLink>
              </div>
            </div>
          </div>

          {/* Styled stone location panel (no iframe) */}
          <div className="mt-10 rounded-[2px] border border-linen bg-stone p-8 sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[2px] border border-forest/25 bg-white text-forest">
                  <MapPin
                    className="h-5 w-5"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="font-serif text-[14px] tracking-[0.06em] uppercase text-forest">
                    Bay Ridge, Brooklyn
                  </p>
                  <p className="mt-1 font-serif text-[24px] font-normal leading-snug text-forest sm:text-[28px]">
                    {business.address}
                  </p>
                </div>
              </div>

              <div className="w-full md:w-auto">
                <TrackedLink
                  href={business.mapsUrl}
                  location="contact_map_panel"
                  className="btn-secondary w-full md:w-auto"
                >
                  Open in Google Maps
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </TrackedLink>
                <p className="mt-1.5 text-[12px] text-charcoal/70 md:text-right">
                  opens Google Maps in a new tab
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* General inquiry form band */}
      <section className="bg-stone py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)] lg:items-start">
            <div className="rounded-[2px] border border-linen bg-white p-6 sm:p-10">
              <h2 className="font-serif text-[32px] font-normal text-forest md:text-[38px]">
                Send a message
              </h2>

              {isSubmitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-8 rounded-[2px] border border-linen bg-stone/60 p-6 sm:p-8"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-forest/25 bg-white">
                    <svg
                      viewBox="0 0 36 36"
                      className="h-7 w-7 text-forest"
                      fill="none"
                      aria-hidden="true"
                    >
                      <motion.path
                        d="M8 18.5L15 25.5L28 11.5"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.45,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    </svg>
                  </div>

                  <h3 className="mt-4 font-serif text-[26px] font-normal text-forest">
                    Message received, {name.trim()}.
                  </h3>
                  <p className="mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-charcoal">
                    Our team will reply during office hours. Need us sooner?
                    Call{' '}
                    <TrackedLink
                      href={business.phones.guestRelationsHref}
                      location="contact_form_success"
                      line="guest_relations"
                      className="inline-flex min-h-[44px] min-w-[44px] items-center font-semibold tabular-nums text-forest underline underline-offset-4"
                    >
                      {business.phones.guestRelations}
                    </TrackedLink>
                    .
                  </p>
                  <p className="mt-3 text-[14px] text-forest">
                    (Demo: nothing was sent.)
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-8 space-y-5"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-[14px] font-semibold text-forest"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) {
                            setErrors((prev) => ({ ...prev, name: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={
                          errors.name ? 'contact-name-error' : undefined
                        }
                        className="mt-1.5 min-h-[48px] w-full rounded-[2px] border border-forest/35 bg-white px-3.5 py-2 text-[16px] text-charcoal"
                      />
                      <div aria-live="polite">
                        {errors.name && (
                          <p
                            id="contact-name-error"
                            className="mt-1 text-[13px] font-semibold text-forest"
                          >
                            {errors.name}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-[14px] font-semibold text-forest"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) {
                            setErrors((prev) => ({
                              ...prev,
                              email: undefined,
                            }));
                          }
                        }}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? 'contact-email-error' : undefined
                        }
                        className="mt-1.5 min-h-[48px] w-full rounded-[2px] border border-forest/35 bg-white px-3.5 py-2 text-[16px] text-charcoal placeholder:text-charcoal/40"
                      />
                      <div aria-live="polite">
                        {errors.email && (
                          <p
                            id="contact-email-error"
                            className="mt-1 text-[13px] font-semibold text-forest"
                          >
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-[14px] font-semibold text-forest"
                      >
                        Phone (optional)
                      </label>
                      <input
                        id="contact-phone"
                        name="tel"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="(718) 555-0199"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) {
                            setErrors((prev) => ({
                              ...prev,
                              phone: undefined,
                            }));
                          }
                        }}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={
                          errors.phone ? 'contact-phone-error' : undefined
                        }
                        className="mt-1.5 min-h-[48px] w-full rounded-[2px] border border-forest/35 bg-white px-3.5 py-2 text-[16px] tabular-nums text-charcoal placeholder:text-charcoal/40"
                      />
                      <div aria-live="polite">
                        {errors.phone && (
                          <p
                            id="contact-phone-error"
                            className="mt-1 text-[13px] font-semibold text-forest"
                          >
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-topic"
                        className="block text-[14px] font-semibold text-forest"
                      >
                        Topic
                      </label>
                      <select
                        id="contact-topic"
                        name="topic"
                        value={topic}
                        onChange={(e) =>
                          setTopic(e.target.value as InquiryTopic)
                        }
                        className="mt-1.5 min-h-[48px] w-full rounded-[2px] border border-forest/35 bg-white px-3.5 py-2 text-[16px] text-charcoal"
                      >
                        {TOPICS.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <label
                        htmlFor="contact-message"
                        className="block text-[14px] font-semibold text-forest"
                      >
                        Message
                      </label>
                      <span className="text-[13px] tabular-nums text-charcoal/70">
                        {message.length} / {MAX_MESSAGE_LENGTH}
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      maxLength={MAX_MESSAGE_LENGTH}
                      required
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) {
                          setErrors((prev) => ({
                            ...prev,
                            message: undefined,
                          }));
                        }
                      }}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? 'contact-message-error' : undefined
                      }
                      className="mt-1.5 w-full rounded-[2px] border border-forest/35 bg-white px-3.5 py-3 text-[16px] leading-relaxed text-charcoal"
                    />
                    <div aria-live="polite">
                      {errors.message && (
                        <p
                          id="contact-message-error"
                          className="mt-1 text-[13px] font-semibold text-forest"
                        >
                          {errors.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-2">
                    <TapButton
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin motion-reduce:animate-none"
                            aria-hidden="true"
                          />
                          Sending message…
                        </>
                      ) : (
                        'Send message'
                      )}
                    </TapButton>
                  </div>
                </form>
              )}
            </div>

            {/* Privacy note beside the form */}
            <aside className="rounded-[2px] border border-linen bg-white p-6 sm:p-8">
              <h3 className="font-serif text-[22px] font-normal text-forest">
                Before you write
              </h3>
              <p className="mt-3 text-[16px] leading-[1.7] text-charcoal">
                Please don&apos;t share medical details or symptoms here. Read
                our{' '}
                <Link
                  to="/privacy-policy"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center text-forest underline underline-offset-4 hover:text-forest-dark"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
