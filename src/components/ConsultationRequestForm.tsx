import { useEffect, useRef, useState, type FormEvent } from 'react';
import { animate, createScope, svg } from 'animejs';
import { motion } from 'motion/react';
import {
  bookingChooserCopy,
  business,
  consultationFormCopy,
  type ConsultationInterest,
  type ConsultationTimePreference,
  type ContactPreference,
} from '../content/site';
import { trackEvent } from '../lib/analytics';
import { TrackedLink } from './TrackedLink';

interface ConsultationRequestFormProps {
  initialInterest?: ConsultationInterest | null;
  onBackToChooser: () => void;
}

interface Step1Errors {
  interest?: string;
  timing?: string;
}

interface Step2Errors {
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
  contactMethod?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function countDigits(value: string): number {
  return value.replace(/\D/g, '').length;
}

export function ConsultationRequestForm({
  initialInterest = null,
  onBackToChooser,
}: ConsultationRequestFormProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [interest, setInterest] = useState<ConsultationInterest | null>(
    initialInterest
  );
  const [timing, setTiming] = useState<ConsultationTimePreference | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [contactMethod, setContactMethod] = useState<ContactPreference>('Call');
  const [marketingConsent, setMarketingConsent] = useState(false);

  const [step1Errors, setStep1Errors] = useState<Step1Errors>({});
  const [step2Errors, setStep2Errors] = useState<Step2Errors>({});
  const [statusAnnouncement, setStatusAnnouncement] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const tickSvgRef = useRef<SVGSVGElement | null>(null);
  const tickCircleRef = useRef<SVGCircleElement | null>(null);
  const tickPathRef = useRef<SVGPathElement | null>(null);
  const submitTimerRef = useRef<number | null>(null);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  // Animate success tick with Anime.js v4 svg.createDrawable (skipped on reduced motion)
  useEffect(() => {
    if (
      !isSubmitted ||
      !tickSvgRef.current ||
      !tickCircleRef.current ||
      !tickPathRef.current
    ) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const circleEl = tickCircleRef.current;
    const pathEl = tickPathRef.current;

    const scope = createScope({ root: tickSvgRef }).add(() => {
      animate(svg.createDrawable(circleEl), {
        draw: ['0 0', '0 1'],
        duration: 420,
        ease: 'outCubic',
      });
      animate(svg.createDrawable(pathEl), {
        draw: ['0 0', '0 1'],
        duration: 380,
        delay: 180,
        ease: 'outCubic',
      });
    });

    return () => {
      scope.revert();
    };
  }, [isSubmitted]);

  const handleContinue = () => {
    const errors: Step1Errors = {};
    if (!interest) {
      errors.interest = 'Choose what you are interested in.';
    }
    if (!timing) {
      errors.timing = 'Choose a time that suits you best.';
    }

    setStep1Errors(errors);
    if (Object.keys(errors).length > 0) {
      setStatusAnnouncement(Object.values(errors).join(' '));
      return;
    }

    setStatusAnnouncement('');
    setStep(2);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || isSubmittingRef.current) return;

    const errors: Step2Errors = {};
    if (!firstName.trim()) {
      errors.firstName = 'Enter your first name.';
    }
    if (!lastName.trim()) {
      errors.lastName = 'Enter your last name.';
    }
    if (countDigits(phone) !== 10) {
      errors.phone = 'Enter a phone number with 10 digits';
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!contactMethod) {
      errors.contactMethod = 'Choose how you prefer to be contacted.';
    }

    setStep2Errors(errors);
    if (Object.keys(errors).length > 0) {
      setStatusAnnouncement(Object.values(errors).join(' '));
      const firstInvalidId = errors.firstName
        ? 'consult-first-name'
        : errors.lastName
          ? 'consult-last-name'
          : errors.phone
            ? 'consult-phone'
            : errors.email
              ? 'consult-email'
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
      trackEvent('contact_form_submit', { type: 'consultation' });
    }, 600);
  };

  if (isSubmitted) {
    return (
      <div className="py-4 text-center sm:py-6" aria-live="polite">
        <svg
          ref={tickSvgRef}
          viewBox="0 0 64 64"
          className="mx-auto h-16 w-16"
          fill="none"
          aria-hidden="true"
        >
          <circle
            ref={tickCircleRef}
            cx="32"
            cy="32"
            r="28"
            stroke="#2F5D62"
            strokeWidth="2.5"
          />
          <path
            ref={tickPathRef}
            d="M20 33.5 L28 41.5 L45 23.5"
            stroke="#2F5D62"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <h3 className="mt-5 font-serif text-[28px] font-medium leading-tight text-ink">
          Request received, {firstName.trim()}.
        </h3>

        <p className="mx-auto mt-3 max-w-[46ch] text-[17px] leading-[1.6] text-ink/85">
          Our team will contact you by {contactMethod.toLowerCase()} to confirm
          your consultation time. Need us sooner? Call{' '}
          <TrackedLink
            trackingType="phone"
            phoneLine="guest_relations"
            href={business.phones.guestRelationsHref}
            className="font-semibold tabular-nums text-tide underline decoration-tide/45 underline-offset-4"
          >
            {business.phones.guestRelations}
          </TrackedLink>
          .
        </p>

        <p className="mt-4 text-[14px] text-ink/70">
          {consultationFormCopy.demoNote}
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Back to booking options + progress header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={step === 2 ? () => setStep(1) : onBackToChooser}
          className="inline-flex min-h-[44px] cursor-pointer items-center text-[15px] font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
        >
          {step === 2
            ? consultationFormCopy.backLabel
            : bookingChooserCopy.backToOptionsLabel}
        </button>

        <span className="text-[14px] font-medium tabular-nums text-tide">
          Step {step} of 2
        </span>
      </div>

      {/* Progress bar */}
      <div
        role="progressbar"
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={2}
        aria-label={`Step ${step} of 2`}
        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-mist"
      >
        <div
          className={`h-full rounded-full bg-tide transition-transform duration-200 origin-left ${
            step === 1 ? 'scale-x-50' : 'scale-x-100'
          }`}
        />
      </div>

      {/* Screen-reader live region for inline validation announcements */}
      <div className="sr-only" aria-live="polite">
        {statusAnnouncement}
      </div>

      {step === 1 ? (
        <div className="mt-6 space-y-6">
          {/* Interest selection */}
          <fieldset>
            <legend className="text-[16px] font-semibold text-ink">
              {consultationFormCopy.interestLabel}
            </legend>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {consultationFormCopy.interests.map((option) => {
                const selected = interest === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setInterest(option);
                      setStep1Errors((prev) => ({ ...prev, interest: undefined }));
                    }}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border px-4 text-[15px] font-medium transition-colors duration-150 ${
                      selected
                        ? 'border-tide bg-seaglass text-ink'
                        : 'border-ink/15 bg-mist text-ink hover:border-tide/60 hover:text-tide'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {step1Errors.interest && (
              <p className="mt-2 text-[14px] font-medium text-rose">
                {step1Errors.interest}
              </p>
            )}
          </fieldset>

          {/* Timing selection */}
          <fieldset>
            <legend className="text-[16px] font-semibold text-ink">
              {consultationFormCopy.timingLabel}
            </legend>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {consultationFormCopy.timings.map((option) => {
                const selected = timing === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setTiming(option);
                      setStep1Errors((prev) => ({ ...prev, timing: undefined }));
                    }}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border px-4 text-[15px] font-medium transition-colors duration-150 ${
                      selected
                        ? 'border-tide bg-seaglass text-ink'
                        : 'border-ink/15 bg-mist text-ink hover:border-tide/60 hover:text-tide'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {step1Errors.timing && (
              <p className="mt-2 text-[14px] font-medium text-rose">
                {step1Errors.timing}
              </p>
            )}
          </fieldset>

          <div className="pt-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
              onClick={handleContinue}
              className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full bg-rose px-6 text-[16px] font-semibold text-pearl transition-colors duration-150 hover:bg-rose-hover"
            >
              {consultationFormCopy.continueLabel}
            </motion.button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="consult-first-name"
                className="block text-[15px] font-medium text-ink"
              >
                {consultationFormCopy.firstNameLabel}
              </label>
              <input
                id="consult-first-name"
                name="firstName"
                type="text"
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  setStep2Errors((prev) => ({ ...prev, firstName: undefined }));
                }}
                aria-required="true"
                aria-invalid={Boolean(step2Errors.firstName)}
                aria-describedby={
                  step2Errors.firstName ? 'consult-first-name-error' : undefined
                }
                className="mt-1.5 h-[48px] w-full rounded-[16px] border border-ink/15 bg-mist px-4 text-[16px] text-ink"
              />
              {step2Errors.firstName && (
                <p
                  id="consult-first-name-error"
                  className="mt-1.5 text-[14px] font-medium text-rose"
                >
                  {step2Errors.firstName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="consult-last-name"
                className="block text-[15px] font-medium text-ink"
              >
                {consultationFormCopy.lastNameLabel}
              </label>
              <input
                id="consult-last-name"
                name="lastName"
                type="text"
                autoComplete="family-name"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  setStep2Errors((prev) => ({ ...prev, lastName: undefined }));
                }}
                aria-required="true"
                aria-invalid={Boolean(step2Errors.lastName)}
                aria-describedby={
                  step2Errors.lastName ? 'consult-last-name-error' : undefined
                }
                className="mt-1.5 h-[48px] w-full rounded-[16px] border border-ink/15 bg-mist px-4 text-[16px] text-ink"
              />
              {step2Errors.lastName && (
                <p
                  id="consult-last-name-error"
                  className="mt-1.5 text-[14px] font-medium text-rose"
                >
                  {step2Errors.lastName}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="consult-phone"
                className="block text-[15px] font-medium text-ink"
              >
                {consultationFormCopy.phoneLabel}
              </label>
              <input
                id="consult-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setStep2Errors((prev) => ({ ...prev, phone: undefined }));
                }}
                aria-required="true"
                aria-invalid={Boolean(step2Errors.phone)}
                aria-describedby={
                  step2Errors.phone ? 'consult-phone-error' : undefined
                }
                className="mt-1.5 h-[48px] w-full rounded-[16px] border border-ink/15 bg-mist px-4 text-[16px] tabular-nums text-ink"
              />
              {step2Errors.phone && (
                <p
                  id="consult-phone-error"
                  className="mt-1.5 text-[14px] font-medium text-rose"
                >
                  {step2Errors.phone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="consult-email"
                className="block text-[15px] font-medium text-ink"
              >
                {consultationFormCopy.emailLabel}
              </label>
              <input
                id="consult-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setStep2Errors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-required="true"
                aria-invalid={Boolean(step2Errors.email)}
                aria-describedby={
                  step2Errors.email ? 'consult-email-error' : undefined
                }
                className="mt-1.5 h-[48px] w-full rounded-[16px] border border-ink/15 bg-mist px-4 text-[16px] text-ink"
              />
              {step2Errors.email && (
                <p
                  id="consult-email-error"
                  className="mt-1.5 text-[14px] font-medium text-rose"
                >
                  {step2Errors.email}
                </p>
              )}
            </div>
          </div>

          {/* Best way to reach you */}
          <fieldset>
            <legend className="text-[15px] font-medium text-ink">
              {consultationFormCopy.contactMethodLabel}
            </legend>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {consultationFormCopy.contactMethods.map((method) => {
                const selected = contactMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setContactMethod(method)}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border px-5 text-[15px] font-medium transition-colors duration-150 ${
                      selected
                        ? 'border-tide bg-seaglass text-ink'
                        : 'border-ink/15 bg-mist text-ink hover:border-tide/60 hover:text-tide'
                    }`}
                  >
                    {method}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Privacy note (no free-text medical field) */}
          <p className="rounded-[16px] border border-ink/10 bg-mist px-4 py-3 text-[14px] leading-[1.55] text-ink/80">
            {consultationFormCopy.privacyNote}
          </p>

          {/* Optional unchecked marketing consent */}
          <label className="flex min-h-[44px] cursor-pointer items-start gap-3 pt-1">
            <input
              type="checkbox"
              checked={marketingConsent}
              onChange={(e) => setMarketingConsent(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-tide"
            />
            <span className="text-[15px] leading-snug text-ink/85">
              {consultationFormCopy.consentLabel}
            </span>
          </label>

          <div className="space-y-2.5 pt-1">
            <motion.button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              whileTap={isSubmitting ? undefined : { scale: 0.97 }}
              transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full bg-rose px-6 text-[16px] font-semibold text-pearl transition-[background-color,opacity] duration-150 hover:bg-rose-hover disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting
                ? consultationFormCopy.submittingLabel
                : consultationFormCopy.submitLabel}
            </motion.button>
            <p className="text-center text-[14px] text-ink/75">
              {consultationFormCopy.reassurance}
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
