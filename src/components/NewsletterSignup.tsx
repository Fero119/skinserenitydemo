import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { newsletterCopy } from '../content/site';
import { trackEvent } from '../lib/analytics';

interface NewsletterSignupProps {
  variant?: 'strip' | 'footer';
}

interface NewsletterErrors {
  firstName?: string;
  email?: string;
  consent?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterSignup({ variant = 'strip' }: NewsletterSignupProps) {
  const idPrefix = useId();
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<NewsletterErrors>({});
  const [statusAnnouncement, setStatusAnnouncement] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const submitTimerRef = useRef<number | null>(null);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || isSubmittingRef.current) return;

    const nextErrors: NewsletterErrors = {};
    if (!firstName.trim()) {
      nextErrors.firstName = 'Enter your first name.';
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!consent) {
      nextErrors.consent = 'Tick the box to confirm you want to receive emails.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatusAnnouncement(Object.values(nextErrors).join(' '));
      const firstInvalidId = nextErrors.firstName
        ? `${idPrefix}-first-name`
        : nextErrors.email
          ? `${idPrefix}-email`
          : nextErrors.consent
            ? `${idPrefix}-consent`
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
      setIsSubscribed(true);
      setStatusAnnouncement(newsletterCopy.successMessage);
      trackEvent('newsletter_signup');
    }, 500);
  };

  const isFooter = variant === 'footer';
  const firstNameId = `${idPrefix}-first-name`;
  const emailId = `${idPrefix}-email`;
  const consentId = `${idPrefix}-consent`;

  return (
    <div
      className={
        isFooter
          ? 'rounded-[16px] border border-seaglass/25 bg-pearl/[0.06] p-6'
          : 'rounded-[16px] border border-ink/10 bg-pearl p-6 sm:p-8'
      }
    >
      <div className="sr-only" aria-live="polite">
        {statusAnnouncement}
      </div>

      <h2
        className={`font-serif font-medium leading-[1.2] tracking-[-0.01em] ${
          isFooter
            ? 'text-[22px] text-mist sm:text-[26px]'
            : 'text-[28px] text-ink sm:text-[32px]'
        }`}
      >
        {newsletterCopy.heading}
      </h2>

      {isSubscribed ? (
        <p
          aria-live="polite"
          className={`mt-4 max-w-[62ch] text-[17px] leading-[1.6] ${
            isFooter ? 'text-mist' : 'text-ink'
          }`}
        >
          {newsletterCopy.successMessage}
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <label
                htmlFor={firstNameId}
                className={`block text-[15px] font-medium ${
                  isFooter ? 'text-mist' : 'text-ink'
                }`}
              >
                {newsletterCopy.firstNameLabel}
              </label>
              <input
                id={firstNameId}
                name="firstName"
                type="text"
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  setErrors((prev) => ({ ...prev, firstName: undefined }));
                }}
                aria-required="true"
                aria-invalid={Boolean(errors.firstName)}
                aria-describedby={
                  errors.firstName ? `${firstNameId}-error` : undefined
                }
                className={`mt-1.5 h-[48px] w-full rounded-[16px] border px-4 text-[16px] text-ink ${
                  isFooter
                    ? 'border-seaglass/35 bg-mist'
                    : 'border-ink/15 bg-mist'
                }`}
              />
              {errors.firstName && (
                <p
                  id={`${firstNameId}-error`}
                  className={`mt-1.5 text-[14px] font-medium ${
                    isFooter ? 'text-[#F9A8B8]' : 'text-rose'
                  }`}
                >
                  {errors.firstName}
                </p>
              )}
            </div>

            <div className="lg:col-span-5">
              <label
                htmlFor={emailId}
                className={`block text-[15px] font-medium ${
                  isFooter ? 'text-mist' : 'text-ink'
                }`}
              >
                {newsletterCopy.emailLabel}
              </label>
              <input
                id={emailId}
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
                  errors.email ? `${emailId}-error` : undefined
                }
                className={`mt-1.5 h-[48px] w-full rounded-[16px] border px-4 text-[16px] text-ink ${
                  isFooter
                    ? 'border-seaglass/35 bg-mist'
                    : 'border-ink/15 bg-mist'
                }`}
              />
              {errors.email && (
                <p
                  id={`${emailId}-error`}
                  className={`mt-1.5 text-[14px] font-medium ${
                    isFooter ? 'text-[#F9A8B8]' : 'text-rose'
                  }`}
                >
                  {errors.email}
                </p>
              )}
            </div>

            <div className="sm:col-span-2 lg:col-span-3 lg:pt-[29px]">
              <motion.button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                whileTap={isSubmitting ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className={`inline-flex h-[52px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-6 text-[16px] font-semibold transition-[background-color,opacity] duration-150 disabled:cursor-not-allowed disabled:opacity-70 ${
                  isFooter
                    ? 'border border-seaglass bg-transparent text-mist hover:bg-pearl/10'
                    : 'bg-rose text-pearl hover:bg-rose-hover'
                }`}
              >
                {isSubmitting
                  ? newsletterCopy.submittingLabel
                  : newsletterCopy.submitLabel}
              </motion.button>
            </div>
          </div>

          <div>
            <label
              htmlFor={consentId}
              className="flex min-h-[44px] cursor-pointer items-start gap-3"
            >
              <input
                id={consentId}
                type="checkbox"
                checked={consent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  setErrors((prev) => ({ ...prev, consent: undefined }));
                }}
                aria-required="true"
                aria-invalid={Boolean(errors.consent)}
                aria-describedby={
                  errors.consent ? `${consentId}-error` : undefined
                }
                className={`mt-1 h-5 w-5 shrink-0 ${
                  isFooter ? 'accent-seaglass' : 'accent-tide'
                }`}
              />
              <span
                className={`text-[15px] leading-snug ${
                  isFooter ? 'text-mist/90' : 'text-ink/85'
                }`}
              >
                {newsletterCopy.consentLabel}
              </span>
            </label>
            {errors.consent && (
              <p
                id={`${consentId}-error`}
                className={`mt-1 text-[14px] font-medium ${
                  isFooter ? 'text-[#F9A8B8]' : 'text-rose'
                }`}
              >
                {errors.consent}
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
