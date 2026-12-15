import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, Phone, X } from 'lucide-react';
import {
  bookingChooserCopy,
  business,
  consultationFormCopy,
  getVagaroLinks,
} from '../content/site';
import { useBooking } from '../context/BookingContext';
import { trackEvent } from '../lib/analytics';
import { getOpenStatus } from '../utils/hours';
import { ConsultationRequestForm } from './ConsultationRequestForm';
import { TrackedLink } from './TrackedLink';
import { VagaroLink } from './VagaroLink';

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
  return Array.from(container.querySelectorAll<HTMLElement>(selector));
}

export function BookingChooser() {
  const { pathname } = useLocation();
  const { isOpen, initialInterest, startInForm, closeBookingChooser } =
    useBooking();
  const [viewOverride, setViewOverride] = useState<'chooser' | 'form' | null>(
    null
  );
  const [isMobile, setIsMobile] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const view: 'chooser' | 'form' =
    viewOverride ?? (startInForm ? 'form' : 'chooser');

  useEffect(() => {
    const media = window.matchMedia('(max-width: 639px)');
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  // Reset manual view override whenever modal closes
  useEffect(() => {
    if (!isOpen) {
      setViewOverride(null);
    }
  }, [isOpen]);

  // Move focus into dialog on open and when switching between chooser and form views
  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = requestAnimationFrame(() => {
      if (dialogRef.current) {
        const focusables = getFocusableElements(dialogRef.current);
        focusables[0]?.focus();
      }
    });

    return () => cancelAnimationFrame(focusTimer);
  }, [isOpen, view]);

  // Trap focus, handle Escape, and lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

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
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeBookingChooser]);

  const now = new Date();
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

  const vagaroBookLink = getVagaroLinks().find((link) => link.key === 'book');

  const handleOpenAestheticForm = () => {
    trackEvent('booking_cta_click', {
      page: pathname,
      destination: 'aesthetic_form',
    });
    setViewOverride('form');
  };

  const handleZocdocClick = () => {
    trackEvent('booking_cta_click', {
      page: pathname,
      destination: 'zocdoc',
    });
  };

  const handlePhoneClick = () => {
    trackEvent('booking_cta_click', {
      page: pathname,
      destination: 'phone',
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
          {/* Overlay fades */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeBookingChooser}
            aria-hidden="true"
            className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
          />

          {/* Panel: slides up from bottom on mobile; scales 0.96 -> 1 on desktop */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-chooser-title"
            initial={
              isMobile
                ? { opacity: 0, y: 40 }
                : { opacity: 0, scale: 0.96 }
            }
            animate={
              isMobile
                ? { opacity: 1, y: 0 }
                : { opacity: 1, scale: 1 }
            }
            exit={
              isMobile
                ? { opacity: 0, y: 40 }
                : { opacity: 0, scale: 0.96 }
            }
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] border border-ink/10 bg-pearl p-6 pb-[max(2rem,env(safe-area-inset-bottom))] shadow-[var(--shadow-floating)] sm:rounded-[28px] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="booking-chooser-title"
                className="font-serif text-[28px] font-medium leading-tight text-ink sm:text-[32px]"
              >
                {view === 'chooser'
                  ? bookingChooserCopy.title
                  : consultationFormCopy.title}
              </h2>
              <button
                type="button"
                onClick={closeBookingChooser}
                aria-label={bookingChooserCopy.closeLabel}
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-mist text-ink transition-colors duration-150 hover:border-tide/40 hover:text-tide"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {view === 'chooser' ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {/* Option A: Aesthetic consultation */}
                <div className="flex flex-col justify-between rounded-[16px] border border-ink/10 bg-mist p-5 sm:p-6">
                  <div>
                    <h3 className="font-serif text-[22px] font-medium text-ink">
                      {bookingChooserCopy.aesthetic.heading}
                    </h3>
                    <p className="mt-2 text-[15px] leading-[1.55] text-ink/80">
                      {bookingChooserCopy.aesthetic.description}
                    </p>
                    <p className="mt-4 text-[14px] font-medium tabular-nums text-tide">
                      {aestheticStatus.text}
                    </p>
                  </div>

                  <div className="mt-6 space-y-3">
                    {vagaroBookLink ? (
                      <>
                        <div>
                          <VagaroLink
                            link={vagaroBookLink}
                            iconClassName="h-4 w-4 shrink-0"
                            className="inline-flex h-[52px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-rose px-5 text-[15px] font-semibold text-pearl transition-colors duration-150 hover:bg-rose-hover"
                          />
                          <p className="mt-1.5 text-center text-[13px] text-ink/75">
                            {bookingChooserCopy.aesthetic.newTabNote}
                          </p>
                          <p className="mt-1 text-center text-[13px] text-ink/75">
                            {bookingChooserCopy.aesthetic.fallbackPrefix}
                            <TrackedLink
                              trackingType="phone"
                              phoneLine="guest_relations"
                              href={business.phones.guestRelationsHref}
                              onClick={handlePhoneClick}
                              className="font-semibold tabular-nums text-tide underline decoration-tide/45 underline-offset-4"
                            >
                              {business.phones.guestRelations}
                            </TrackedLink>
                            .
                          </p>
                        </div>

                        <div className="text-center">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            transition={{
                              duration: 0.14,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            onClick={handleOpenAestheticForm}
                            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center px-3 text-[15px] font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                          >
                            {bookingChooserCopy.aesthetic.primaryAction}
                          </motion.button>
                        </div>
                      </>
                    ) : (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                        onClick={handleOpenAestheticForm}
                        className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-rose px-5 text-[15px] font-semibold text-pearl transition-colors duration-150 hover:bg-rose-hover"
                      >
                        {bookingChooserCopy.aesthetic.primaryAction}
                      </motion.button>
                    )}

                    <TrackedLink
                      trackingType="phone"
                      phoneLine="guest_relations"
                      href={business.phones.guestRelationsHref}
                      onClick={handlePhoneClick}
                      className="inline-flex h-[52px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-tide px-5 text-[15px] font-semibold tabular-nums text-tide transition-colors duration-150 hover:bg-pearl"
                    >
                      <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{bookingChooserCopy.aesthetic.phoneAction}</span>
                    </TrackedLink>
                  </div>
                </div>

                {/* Option B: Medical practice appointment */}
                <div className="flex flex-col justify-between rounded-[16px] border border-ink/10 bg-pearl p-5 sm:p-6">
                  <div>
                    <h3 className="font-serif text-[22px] font-medium text-ink">
                      {bookingChooserCopy.medical.heading}
                    </h3>
                    <p className="mt-2 text-[15px] leading-[1.55] text-ink/80">
                      {bookingChooserCopy.medical.description}
                    </p>
                    <p className="mt-4 text-[14px] font-medium tabular-nums text-tide">
                      {medicalStatus.text}
                    </p>
                  </div>

                  <div className="mt-6 space-y-3">
                    <div>
                      <a
                        href={business.booking.medical.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleZocdocClick}
                        className="inline-flex h-[52px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-tide bg-seaglass/40 px-5 text-[15px] font-semibold text-ink transition-colors duration-150 hover:bg-seaglass/70"
                      >
                        <span>{business.booking.medical.label}</span>
                        <ExternalLink
                          className="h-4 w-4 shrink-0 text-tide"
                          aria-hidden="true"
                        />
                      </a>
                      <p className="mt-1.5 text-center text-[13px] text-ink/75">
                        {bookingChooserCopy.medical.newTabNote}
                      </p>
                      <p className="mt-1 text-center text-[13px] text-ink/75">
                        {bookingChooserCopy.medical.fallbackPrefix}
                        <TrackedLink
                          trackingType="phone"
                          phoneLine="medical_office"
                          href={business.phones.medicalOfficeHref}
                          onClick={handlePhoneClick}
                          className="font-semibold tabular-nums text-tide underline decoration-tide/45 underline-offset-4"
                        >
                          {business.phones.medicalOffice}
                        </TrackedLink>
                        .
                      </p>
                    </div>
                    <TrackedLink
                      trackingType="phone"
                      phoneLine="medical_office"
                      href={business.phones.medicalOfficeHref}
                      onClick={handlePhoneClick}
                      className="inline-flex h-[52px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-tide px-5 text-[15px] font-semibold tabular-nums text-tide transition-colors duration-150 hover:bg-mist"
                    >
                      <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{bookingChooserCopy.medical.phoneAction}</span>
                    </TrackedLink>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-5">
                <ConsultationRequestForm
                  initialInterest={initialInterest}
                  onBackToChooser={() => setViewOverride('chooser')}
                />
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
