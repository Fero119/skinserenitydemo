import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Phone, X } from 'lucide-react';
import { business } from '../content/site';
import { useBooking } from '../context/BookingContext';
import { trackEvent } from '../lib/analytics';
import { getOpenStatus } from '../utils/hours';
import { ConsultationRequestForm } from './ConsultationRequestForm';
import { TapAnchor, TapButton } from './MotionPrimitives';
import { TrackedLink } from './TrackedLink';

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
  return Array.from(container.querySelectorAll<HTMLElement>(selector));
}

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (event: MediaQueryListEvent) =>
      setIsMobile(event.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

export function BookingChooser() {
  const { isOpen, preselectedInterest, closeBookingChooser } = useBooking();
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [view, setView] = useState<'choose' | 'form'>('choose');

  useEffect(() => {
    if (!isOpen) {
      setView('choose');
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = requestAnimationFrame(() => {
      if (dialogRef.current) {
        const focusables = getFocusableElements(dialogRef.current);
        focusables[0]?.focus();
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeBookingChooser();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = getFocusableElements(dialogRef.current);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (!dialogRef.current.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
          return;
        }

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeBookingChooser]);

  const aestheticStatus = getOpenStatus(business.hours.aesthetic);
  const medicalStatus = getOpenStatus(business.hours.medical);

  const panelInitial = prefersReducedMotion
    ? { opacity: 0 }
    : isMobile
      ? { opacity: 0, y: 48 }
      : { opacity: 0, y: 12 };

  const panelAnimate = prefersReducedMotion
    ? { opacity: 1 }
    : { opacity: 1, y: 0 };

  const panelExit = prefersReducedMotion
    ? { opacity: 0 }
    : isMobile
      ? { opacity: 0, y: 48 }
      : { opacity: 0, y: 12 };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:p-6 md:items-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            onClick={closeBookingChooser}
            className="fixed inset-0 bg-charcoal/45"
            aria-hidden="true"
          />

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-chooser-title"
            initial={panelInitial}
            animate={panelAnimate}
            exit={panelExit}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.24,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 max-h-[92dvh] w-full max-w-2xl overflow-x-hidden overflow-y-auto rounded-t-[2px] border border-linen bg-white p-6 shadow-[var(--shadow-floating)] md:rounded-[2px] md:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-linen pb-4">
              <h2
                id="booking-chooser-title"
                className="font-serif text-[26px] font-normal leading-tight text-forest sm:text-[32px]"
              >
                {view === 'choose'
                  ? 'What would you like to book?'
                  : 'Request a free consultation'}
              </h2>
              <button
                type="button"
                onClick={closeBookingChooser}
                aria-label="Close"
                className="inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-forest/30 bg-white text-forest transition-colors hover:bg-linen"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {view === 'choose' ? (
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {/* Card A: Aesthetic consultation */}
                <div className="card-interactive flex flex-col justify-between rounded-[2px] border border-linen bg-stone/50 p-5 sm:p-6">
                  <div>
                    <h3 className="font-serif text-[24px] font-normal leading-snug text-forest">
                      Aesthetic consultation
                    </h3>
                    <p className="mt-2 text-[15px] leading-[1.65] text-charcoal">
                      Injectables, skin treatments, VIP membership or wellness
                      services. Free.
                    </p>
                    <p className="mt-3 text-[13px] font-semibold text-forest">
                      Aesthetic office: {aestheticStatus}
                    </p>
                  </div>

                  <div className="mt-6 space-y-3">
                    <TapButton
                      type="button"
                      onClick={() => {
                        trackEvent('booking_cta_click', {
                          page: pathname,
                          destination: 'aesthetic_form',
                        });
                        setView('form');
                      }}
                      className="btn-primary w-full"
                    >
                      Request a consultation
                    </TapButton>

                    <TrackedLink
                      href={business.phones.guestRelationsHref}
                      location="booking_chooser"
                      line="guest_relations"
                      secondaryEvent={{
                        name: 'booking_cta_click',
                        params: { page: pathname, destination: 'phone' },
                      }}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 text-[15px] font-semibold tabular-nums text-forest underline underline-offset-4 hover:text-forest-dark"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      Call {business.phones.guestRelations}
                    </TrackedLink>
                  </div>
                </div>

                {/* Card B: Medical practice appointment */}
                <div className="card-interactive flex flex-col justify-between rounded-[2px] border border-linen bg-white p-5 sm:p-6">
                  <div>
                    <h3 className="font-serif text-[24px] font-normal leading-snug text-forest">
                      Medical practice appointment
                    </h3>
                    <p className="mt-2 text-[15px] leading-[1.65] text-charcoal">
                      Internal and functional medicine with Dr. Suponya. Booked
                      through Zocdoc.
                    </p>
                    <p className="mt-3 text-[13px] font-semibold text-forest">
                      Medical practice: {medicalStatus}
                    </p>
                  </div>

                  <div className="mt-6 space-y-3">
                    <div>
                      <TapAnchor
                        href={business.booking.medical}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackEvent('booking_cta_click', {
                            page: pathname,
                            destination: 'zocdoc',
                          })
                        }
                        className="btn-secondary w-full"
                      >
                        Book on Zocdoc
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </TapAnchor>
                      <p className="mt-1.5 text-center text-[12px] text-charcoal/70">
                        opens Zocdoc in a new tab
                      </p>
                    </div>

                    <TrackedLink
                      href={business.phones.medicalOfficeHref}
                      location="booking_chooser"
                      line="medical_office"
                      secondaryEvent={{
                        name: 'booking_cta_click',
                        params: { page: pathname, destination: 'phone' },
                      }}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 text-[15px] font-semibold tabular-nums text-forest underline underline-offset-4 hover:text-forest-dark"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      Call {business.phones.medicalOffice}
                    </TrackedLink>

                    <p className="text-center text-[13px] text-charcoal/75">
                      Zocdoc not loading? Call{' '}
                      <TrackedLink
                        href={business.phones.medicalOfficeHref}
                        location="booking_chooser_fallback"
                        line="medical_office"
                        className="inline-flex min-h-[46px] min-w-[46px] items-center tabular-nums text-forest underline underline-offset-4"
                      >
                        {business.phones.medicalOffice}
                      </TrackedLink>
                      .
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-6">
                <ConsultationRequestForm
                  initialInterest={preselectedInterest}
                  onBack={() => setView('choose')}
                  onClose={closeBookingChooser}
                />
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
