import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from 'react';
import { Loader2 } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import { TapButton } from './MotionPrimitives';

interface NewsletterSignupProps {
  variant?: 'strip' | 'footer';
  sectionRef?: RefObject<HTMLElement | null>;
}

interface NewsletterErrors {
  firstName?: string;
  email?: string;
  consent?: string;
}

function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

export function NewsletterSignup({
  variant = 'strip',
  sectionRef,
}: NewsletterSignupProps) {
  const uid = useId();
  const firstNameId = `${uid}-first-name`;
  const emailId = `${uid}-email`;
  const consentId = `${uid}-consent`;

  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<NewsletterErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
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

    const nextErrors: NewsletterErrors = {};
    if (!firstName.trim()) {
      nextErrors.firstName = 'Enter your first name.';
    }
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!consent) {
      nextErrors.consent = 'Please confirm that you want to receive emails.';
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
      trackEvent('newsletter_signup');
      setIsSubscribed(true);
    }, 600);
  };

  const isFooter = variant === 'footer';

  const formContent = isSubscribed ? (
    <div
      role="status"
      aria-live="polite"
      className={
        isFooter
          ? 'mt-4 rounded-[2px] border border-sage/40 bg-stone/10 px-4 py-3.5 text-[15px] leading-relaxed text-stone'
          : 'mt-6 rounded-[2px] border border-forest/30 bg-white px-5 py-4 text-[16px] leading-relaxed text-charcoal'
      }
    >
      You&apos;re subscribed. Check your inbox to confirm. (Demo: nothing was
      sent.)
    </div>
  ) : (
    <form onSubmit={handleSubmit} noValidate className="mt-5">
      <div
        className={
          isFooter
            ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.2fr_auto] lg:items-start'
            : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_auto] lg:items-start'
        }
      >
        <div>
          <label
            htmlFor={firstNameId}
            className={
              isFooter
                ? 'block text-[13px] font-semibold text-stone'
                : 'block text-[14px] font-semibold text-forest'
            }
          >
            First name
          </label>
          <input
            id={firstNameId}
            name="given-name"
            type="text"
            autoComplete="given-name"
            required
            value={firstName}
            onChange={(e) => {
              setFirstName(e.target.value);
              if (errors.firstName) {
                setErrors((prev) => ({ ...prev, firstName: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={
              errors.firstName ? `${firstNameId}-error` : undefined
            }
            className={
              isFooter
                ? 'mt-1.5 min-h-[48px] w-full rounded-[2px] border border-stone/35 bg-white px-3.5 py-2 text-[15px] text-charcoal'
                : 'mt-1.5 min-h-[48px] w-full rounded-[2px] border border-forest/35 bg-white px-3.5 py-2 text-[16px] text-charcoal'
            }
          />
          <div aria-live="polite">
            {errors.firstName && (
              <p
                id={`${firstNameId}-error`}
                className={
                  isFooter
                    ? 'mt-1 text-[13px] font-semibold text-sage'
                    : 'mt-1 text-[13px] font-semibold text-forest'
                }
              >
                {errors.firstName}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor={emailId}
            className={
              isFooter
                ? 'block text-[13px] font-semibold text-stone'
                : 'block text-[14px] font-semibold text-forest'
            }
          >
            Email
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${emailId}-error` : undefined}
            className={
              isFooter
                ? 'mt-1.5 min-h-[48px] w-full rounded-[2px] border border-stone/35 bg-white px-3.5 py-2 text-[15px] text-charcoal placeholder:text-charcoal/40'
                : 'mt-1.5 min-h-[48px] w-full rounded-[2px] border border-forest/35 bg-white px-3.5 py-2 text-[16px] text-charcoal placeholder:text-charcoal/40'
            }
          />
          <div aria-live="polite">
            {errors.email && (
              <p
                id={`${emailId}-error`}
                className={
                  isFooter
                    ? 'mt-1 text-[13px] font-semibold text-sage'
                    : 'mt-1 text-[13px] font-semibold text-forest'
                }
              >
                {errors.email}
              </p>
            )}
          </div>
        </div>

        <div className="sm:col-span-2 lg:col-span-1 lg:pt-[26px]">
          <TapButton
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70 lg:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2
                  className="h-4 w-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                Subscribing…
              </>
            ) : (
              'Subscribe'
            )}
          </TapButton>
        </div>
      </div>

      <div className="mt-3">
        <label
          htmlFor={consentId}
          className={
            isFooter
              ? 'flex min-h-[44px] cursor-pointer items-start gap-3 text-[14px] leading-relaxed text-stone/90'
              : 'flex min-h-[44px] cursor-pointer items-start gap-3 text-[14px] leading-relaxed text-charcoal'
          }
        >
          <input
            id={consentId}
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (errors.consent) {
                setErrors((prev) => ({ ...prev, consent: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={
              errors.consent ? `${consentId}-error` : undefined
            }
            className="mt-1 h-4 w-4 shrink-0 accent-forest"
          />
          <span>
            Yes, email me news and offers. I can unsubscribe at any time.
          </span>
        </label>
        <div aria-live="polite">
          {errors.consent && (
            <p
              id={`${consentId}-error`}
              className={
                isFooter
                  ? 'mt-1 text-[13px] font-semibold text-sage'
                  : 'mt-1 text-[13px] font-semibold text-forest'
              }
            >
              {errors.consent}
            </p>
          )}
        </div>
      </div>
    </form>
  );

  if (isFooter) {
    return (
      <div
        aria-label="Newsletter signup"
        className="mt-12 border-t border-stone/15 pt-10"
      >
        <div className="max-w-3xl">
          <h2 className="font-serif text-[24px] font-normal leading-snug text-stone">
            Seasonal skin tips and member events
          </h2>
          {formContent}
        </div>
      </div>
    );
  }

  return (
    <section
      id="newsletter"
      ref={sectionRef}
      aria-labelledby={`${uid}-heading`}
      className="border-t border-linen bg-stone py-16 md:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h2
          id={`${uid}-heading`}
          className="font-serif text-[32px] font-normal leading-tight text-forest md:text-[38px]"
        >
          Seasonal skin tips and member events
        </h2>
        {formContent}
      </div>
    </section>
  );
}
