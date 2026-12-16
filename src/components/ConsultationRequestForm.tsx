import { useEffect, useRef, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { business } from '../content/site';
import type { ConsultationInterest } from '../context/BookingContext';
import { trackEvent } from '../lib/analytics';
import { TapButton } from './MotionPrimitives';
import { TrackedLink } from './TrackedLink';

const INTEREST_OPTIONS: ConsultationInterest[] = [
  'Injectables & Fillers',
  'Face & Body',
  'Health & Wellness',
  'VIP membership',
  'Not sure yet',
];

const TIMING_OPTIONS = [
  'Weekday mornings',
  'Weekday afternoons',
  'Saturdays',
  'Any time',
] as const;

type TimingOption = (typeof TIMING_OPTIONS)[number];

const CONTACT_METHODS = ['Call', 'Text', 'Email'] as const;
type ContactMethod = (typeof CONTACT_METHODS)[number];

interface ConsultationRequestFormProps {
  initialInterest?: ConsultationInterest | null;
  onBack: () => void;
  onClose: () => void;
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

function countPhoneDigits(raw: string): number {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) {
    return 10;
  }
  return digits.length;
}

function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

export function ConsultationRequestForm({
  initialInterest,
  onBack,
  onClose,
}: ConsultationRequestFormProps) {
  const prefersReducedMotion = useReducedMotion();
  const [step, setStep] = useState<1 | 2 | 'success'>(1);

  // Step 1 state
  const [interest, setInterest] = useState<ConsultationInterest | ''>(
    initialInterest ?? ''
  );
  const [timing, setTiming] = useState<TimingOption | ''>('');
  const [step1Errors, setStep1Errors] = useState<Step1Errors>({});

  // Step 2 state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [contactMethod, setContactMethod] = useState<ContactMethod | ''>('');
  const [emailConsent, setEmailConsent] = useState(false);
  const [step2Errors, setStep2Errors] = useState<Step2Errors>({});

  // Submit state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const firstNameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialInterest) {
      setInterest(initialInterest);
    }
  }, [initialInterest]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (step === 2) {
      requestAnimationFrame(() => {
        firstNameInputRef.current?.focus();
      });
    }
  }, [step]);

  const handleContinue = () => {
    const errors: Step1Errors = {};
    if (!interest) {
      errors.interest = 'Choose what you are interested in.';
    }
    if (!timing) {
      errors.timing = 'Choose when suits you best.';
    }

    if (Object.keys(errors).length > 0) {
      setStep1Errors(errors);
      return;
    }

    setStep1Errors({});
    setStep(2);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    const errors: Step2Errors = {};
    if (!firstName.trim()) {
      errors.firstName = 'Enter your first name.';
    }
    if (!lastName.trim()) {
      errors.lastName = 'Enter your last name.';
    }
    if (countPhoneDigits(phone) !== 10) {
      errors.phone = 'Enter a phone number with 10 digits.';
    }
    if (!isValidEmail(email)) {
      errors.email = 'Enter a valid email address.';
    }
    if (!contactMethod) {
      errors.contactMethod = 'Choose the best way to reach you.';
    }

    if (Object.keys(errors).length > 0) {
      setStep2Errors(errors);
      return;
    }

    setStep2Errors({});
    submitLockRef.current = true;
    setIsSubmitting(true);

    // TODO: connect to approved inbox/CRM
    timerRef.current = window.setTimeout(() => {
      setIsSubmitting(false);
      submitLockRef.current = false;
      trackEvent('contact_form_submit', { type: 'consultation' });
      setStep('success');
    }, 600);
  };

  if (step === 'success') {
    const methodText = contactMethod ? contactMethod.toLowerCase() : 'phone';
    return (
      <div className="py-4 text-center" role="status" aria-live="polite">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-forest/25 bg-stone">
          <svg
            viewBox="0 0 36 36"
            className="h-8 w-8 text-forest"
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

        <h3 className="mt-5 font-serif text-[28px] font-normal leading-tight text-forest">
          Request received, {firstName.trim()}.
        </h3>

        <p className="mx-auto mt-3 max-w-[46ch] text-[16px] leading-[1.7] text-charcoal">
          Our team will contact you by {methodText} to confirm your consultation
          time. Need us sooner? Call{' '}
          <TrackedLink
            href={business.phones.guestRelationsHref}
            location="consultation_success"
            line="guest_relations"
            className="inline-flex min-h-[44px] min-w-[44px] items-center font-semibold tabular-nums text-forest underline underline-offset-4"
          >
            {business.phones.guestRelations}
          </TrackedLink>
          .
        </p>

        <p className="mt-4 text-[14px] text-forest">
          (Demo: nothing was sent.)
        </p>

        <div className="mt-7 flex justify-center">
          <TapButton type="button" onClick={onClose} className="btn-secondary">
            Close
          </TapButton>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Step progress bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-[13px] font-semibold tracking-[0.04em] uppercase text-forest">
          <span>Step {step} of 2</span>
          <span className="font-normal normal-case tracking-normal text-charcoal/70">
            {step === 1 ? 'Your preferences' : 'Your contact details'}
          </span>
        </div>
        <div
          className="mt-2 h-1.5 w-full overflow-hidden rounded-[2px] bg-linen"
          aria-hidden="true"
        >
          <div
            className="h-full w-full origin-left bg-forest transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ transform: step === 1 ? 'scaleX(0.5)' : 'scaleX(1)' }}
          />
        </div>
      </div>

      {step === 1 ? (
        <div className="space-y-6">
          {/* Interest selection */}
          <fieldset>
            <legend className="font-serif text-[20px] font-normal text-forest">
              What are you interested in?
            </legend>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {INTEREST_OPTIONS.map((option) => {
                const selected = interest === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setInterest(option);
                      setStep1Errors((prev) => ({
                        ...prev,
                        interest: undefined,
                      }));
                    }}
                    className={`min-h-[44px] cursor-pointer rounded-[2px] border px-4 py-2 text-[15px] transition-colors duration-150 ${
                      selected
                        ? 'border-forest bg-sage font-semibold text-charcoal'
                        : 'border-linen bg-white text-charcoal hover:border-forest/50 hover:bg-stone'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            <div aria-live="polite" className="mt-2 min-h-[20px]">
              {step1Errors.interest && (
                <p className="text-[14px] font-semibold text-forest">
                  {step1Errors.interest}
                </p>
              )}
            </div>
          </fieldset>

          {/* Timing selection */}
          <fieldset>
            <legend className="font-serif text-[20px] font-normal text-forest">
              When suits you best?
            </legend>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {TIMING_OPTIONS.map((option) => {
                const selected = timing === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setTiming(option);
                      setStep1Errors((prev) => ({
                        ...prev,
                        timing: undefined,
                      }));
                    }}
                    className={`min-h-[44px] cursor-pointer rounded-[2px] border px-4 py-2 text-[15px] transition-colors duration-150 ${
                      selected
                        ? 'border-forest bg-sage font-semibold text-charcoal'
                        : 'border-linen bg-white text-charcoal hover:border-forest/50 hover:bg-stone'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            <div aria-live="polite" className="mt-2 min-h-[20px]">
              {step1Errors.timing && (
                <p className="text-[14px] font-semibold text-forest">
                  {step1Errors.timing}
                </p>
              )}
            </div>
          </fieldset>

          <div className="flex flex-col-reverse gap-3 border-t border-linen pt-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 text-[15px] text-forest underline underline-offset-4 hover:text-forest-dark sm:justify-start"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
            <TapButton
              type="button"
              onClick={handleContinue}
              className="btn-primary w-full sm:w-auto"
            >
              Continue
            </TapButton>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="consult-first-name"
                className="block text-[14px] font-semibold text-forest"
              >
                First name
              </label>
              <input
                ref={firstNameInputRef}
                id="consult-first-name"
                name="given-name"
                type="text"
                autoComplete="given-name"
                required
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  if (step2Errors.firstName) {
                    setStep2Errors((prev) => ({
                      ...prev,
                      firstName: undefined,
                    }));
                  }
                }}
                aria-invalid={Boolean(step2Errors.firstName)}
                aria-describedby={
                  step2Errors.firstName ? 'consult-first-name-error' : undefined
                }
                className="mt-1.5 min-h-[46px] w-full rounded-[2px] border border-forest/35 bg-white px-3.5 py-2 text-[16px] text-charcoal"
              />
              <div aria-live="polite">
                {step2Errors.firstName && (
                  <p
                    id="consult-first-name-error"
                    className="mt-1 text-[13px] font-semibold text-forest"
                  >
                    {step2Errors.firstName}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="consult-last-name"
                className="block text-[14px] font-semibold text-forest"
              >
                Last name
              </label>
              <input
                id="consult-last-name"
                name="family-name"
                type="text"
                autoComplete="family-name"
                required
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  if (step2Errors.lastName) {
                    setStep2Errors((prev) => ({
                      ...prev,
                      lastName: undefined,
                    }));
                  }
                }}
                aria-invalid={Boolean(step2Errors.lastName)}
                aria-describedby={
                  step2Errors.lastName ? 'consult-last-name-error' : undefined
                }
                className="mt-1.5 min-h-[46px] w-full rounded-[2px] border border-forest/35 bg-white px-3.5 py-2 text-[16px] text-charcoal"
              />
              <div aria-live="polite">
                {step2Errors.lastName && (
                  <p
                    id="consult-last-name-error"
                    className="mt-1 text-[13px] font-semibold text-forest"
                  >
                    {step2Errors.lastName}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="consult-phone"
                className="block text-[14px] font-semibold text-forest"
              >
                Mobile phone
              </label>
              <input
                id="consult-phone"
                name="tel"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                placeholder="(718) 555-0199"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (step2Errors.phone) {
                    setStep2Errors((prev) => ({ ...prev, phone: undefined }));
                  }
                }}
                aria-invalid={Boolean(step2Errors.phone)}
                aria-describedby={
                  step2Errors.phone ? 'consult-phone-error' : undefined
                }
                className="mt-1.5 min-h-[46px] w-full rounded-[2px] border border-forest/35 bg-white px-3.5 py-2 text-[16px] tabular-nums text-charcoal placeholder:text-charcoal/40"
              />
              <div aria-live="polite">
                {step2Errors.phone && (
                  <p
                    id="consult-phone-error"
                    className="mt-1 text-[13px] font-semibold text-forest"
                  >
                    {step2Errors.phone}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="consult-email"
                className="block text-[14px] font-semibold text-forest"
              >
                Email
              </label>
              <input
                id="consult-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (step2Errors.email) {
                    setStep2Errors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                aria-invalid={Boolean(step2Errors.email)}
                aria-describedby={
                  step2Errors.email ? 'consult-email-error' : undefined
                }
                className="mt-1.5 min-h-[46px] w-full rounded-[2px] border border-forest/35 bg-white px-3.5 py-2 text-[16px] text-charcoal placeholder:text-charcoal/40"
              />
              <div aria-live="polite">
                {step2Errors.email && (
                  <p
                    id="consult-email-error"
                    className="mt-1 text-[13px] font-semibold text-forest"
                  >
                    {step2Errors.email}
                  </p>
                )}
              </div>
            </div>
          </div>

          <fieldset>
            <legend className="block text-[14px] font-semibold text-forest">
              Best way to reach you
            </legend>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {CONTACT_METHODS.map((method) => {
                const selected = contactMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setContactMethod(method);
                      setStep2Errors((prev) => ({
                        ...prev,
                        contactMethod: undefined,
                      }));
                    }}
                    className={`min-h-[44px] min-w-[84px] cursor-pointer rounded-[2px] border px-4 py-2 text-[15px] transition-colors duration-150 ${
                      selected
                        ? 'border-forest bg-sage font-semibold text-charcoal'
                        : 'border-linen bg-white text-charcoal hover:border-forest/50 hover:bg-stone'
                    }`}
                  >
                    {method}
                  </button>
                );
              })}
            </div>
            <div aria-live="polite">
              {step2Errors.contactMethod && (
                <p className="mt-1 text-[13px] font-semibold text-forest">
                  {step2Errors.contactMethod}
                </p>
              )}
            </div>
          </fieldset>

          <p className="rounded-[2px] border border-linen bg-stone/70 px-3.5 py-2.5 text-[14px] leading-relaxed text-charcoal/90">
            Please don&apos;t include medical details here. We&apos;ll discuss
            your health privately at your consultation.
          </p>

          <label className="flex min-h-[44px] cursor-pointer items-start gap-3 pt-1 text-[14px] leading-relaxed text-charcoal">
            <input
              type="checkbox"
              checked={emailConsent}
              onChange={(e) => setEmailConsent(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-forest"
            />
            <span>Send me occasional offers and news by email.</span>
          </label>

          <div className="space-y-3 border-t border-linen pt-5">
            <TapButton
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  Sending request…
                </>
              ) : (
                'Request my free consultation'
              )}
            </TapButton>
            <p className="text-center text-[13px] text-charcoal/75">
              Takes 30 seconds. We&apos;ll contact you during office hours to
              confirm a time.
            </p>
            <div className="flex justify-start">
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={isSubmitting}
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-1.5 text-[14px] text-forest underline underline-offset-4 hover:text-forest-dark disabled:opacity-50"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to step 1
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
