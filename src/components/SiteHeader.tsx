import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import {
  business,
  footerCopy,
  getVagaroLinks,
  navigation,
} from '../content/site';
import { useBooking } from '../context/BookingContext';
import { ReadingProgressBar } from './ReadingProgressBar';
import { TrackedLink } from './TrackedLink';
import { VagaroLink } from './VagaroLink';

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
  return Array.from(container.querySelectorAll<HTMLElement>(selector));
}

export function SiteHeader() {
  const { pathname } = useLocation();
  const { openBookingChooser } = useBooking();
  const prefersReducedMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const giftsLink = getVagaroLinks().find((item) => item.key === 'gifts');

  const lastScrollYRef = useRef(0);
  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);

  // Close mobile menu when route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Hide header on scroll down, show on scroll up (compositor-only translateY; disabled on reduced motion)
  useEffect(() => {
    if (prefersReducedMotion) {
      setHeaderHidden(false);
      return;
    }

    const handleScroll = () => {
      if (menuOpen) {
        setHeaderHidden(false);
        return;
      }

      const currentY = window.scrollY;
      const previousY = lastScrollYRef.current;

      if (currentY <= 80) {
        setHeaderHidden(false);
      } else if (currentY > previousY + 8) {
        const focusInsideHeader =
          headerRef.current?.contains(document.activeElement) ?? false;
        if (!focusInsideHeader) {
          setHeaderHidden(true);
        }
      } else if (currentY < previousY - 8) {
        setHeaderHidden(false);
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [menuOpen, prefersReducedMotion]);

  // Trap focus, handle Escape, and lock body scroll while mobile sheet is open
  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = requestAnimationFrame(() => {
      if (sheetRef.current) {
        const focusables = getFocusableElements(sheetRef.current);
        focusables[0]?.focus();
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        requestAnimationFrame(() => {
          menuButtonRef.current?.focus();
        });
        return;
      }

      if (event.key === 'Tab' && sheetRef.current) {
        const focusables = getFocusableElements(sheetRef.current);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (!sheetRef.current.contains(document.activeElement)) {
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
  }, [menuOpen]);

  const isRouteActive = (targetPath: string) => {
    if (targetPath === '/') return pathname === '/';
    return pathname === targetPath || pathname.startsWith(`${targetPath}/`);
  };

  const handleCloseMenu = () => {
    setMenuOpen(false);
    requestAnimationFrame(() => {
      menuButtonRef.current?.focus();
    });
  };

  const handleMobileBook = () => {
    setMenuOpen(false);
    openBookingChooser({ returnFocusEl: menuButtonRef.current });
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`sticky top-0 z-40 border-b border-ink/10 bg-mist/95 backdrop-blur-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          headerHidden ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-20 lg:px-8 xl:gap-6">
          {/* Logo wordmark */}
          <Link
            to="/"
            className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap font-serif text-[23px] font-medium tracking-[-0.015em] text-ink xl:text-[26px]"
          >
            {business.wordmark}
          </Link>

          {/* Desktop navigation (5 links) */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-4 lg:flex xl:gap-7"
          >
            {navigation.primary.map((item) => {
              const active = isRouteActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`relative inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap text-[15px] font-medium transition-colors duration-200 xl:text-[16px] ${
                    active ? 'text-ink' : 'text-ink/80 hover:text-tide'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="active-nav-underline"
                      transition={{
                        duration: 0.28,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute inset-x-0 bottom-2 h-[2px] rounded-full bg-tide"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop right actions: optional Gift certificates link + phone + primary CTA */}
          <div className="hidden shrink-0 items-center gap-3 lg:flex xl:gap-4">
            {giftsLink && (
              <VagaroLink
                link={giftsLink}
                iconClassName="h-3.5 w-3.5 shrink-0"
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap text-[14px] font-medium text-ink/80 transition-colors duration-200 hover:text-tide"
              />
            )}
            <TrackedLink
              trackingType="phone"
              phoneLine="guest_relations"
              href={business.phones.guestRelationsHref}
              className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap text-[15px] font-medium tabular-nums text-tide transition-opacity duration-200 hover:opacity-80 xl:text-[16px]"
            >
              {business.phones.guestRelations}
            </TrackedLink>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
              onClick={openBookingChooser}
              className="inline-flex h-[52px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-rose px-4 text-[15px] font-semibold text-pearl transition-colors duration-200 hover:bg-rose-hover xl:px-6 xl:text-[16px]"
            >
              {navigation.ctaLabel}
            </motion.button>
          </div>

          {/* Mobile menu toggle (44x44) */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu-sheet"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-pearl text-ink transition-colors duration-200 hover:border-tide/40 hover:text-tide lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* 2px seaglass reading-progress line on blog articles & treatment detail pages */}
        <ReadingProgressBar />
      </header>

      {/* Full-screen mobile menu sheet */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu-sheet"
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-mist px-4 pb-8 pt-4 sm:px-6 lg:hidden"
          >
            <div className="flex h-12 items-center justify-between border-b border-ink/10 pb-4">
              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-[44px] items-center font-serif text-[24px] font-medium text-ink"
              >
                {business.wordmark}
              </Link>
              <button
                type="button"
                onClick={handleCloseMenu}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-pearl text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="mt-6 flex flex-col">
              {navigation.primary.map((item) => {
                const active = isRouteActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[52px] items-center justify-between border-b border-ink/10 font-serif text-[26px] font-normal ${
                      active ? 'text-tide' : 'text-ink'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="font-sans text-[14px] font-medium text-tide">
                        Current
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-8 space-y-4">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                onClick={handleMobileBook}
                className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full bg-rose px-6 text-[17px] font-semibold text-pearl transition-colors duration-200 hover:bg-rose-hover"
              >
                {navigation.ctaLabel}
              </motion.button>

              <div className="rounded-[16px] border border-ink/10 bg-pearl p-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-[14px] text-ink/70">
                      {footerCopy.guestRelationsLabel}
                    </p>
                    <TrackedLink
                      trackingType="phone"
                      phoneLine="guest_relations"
                      href={business.phones.guestRelationsHref}
                      className="inline-flex min-h-[44px] items-center text-[18px] font-semibold tabular-nums text-tide underline decoration-tide/40 underline-offset-4"
                    >
                      {business.phones.guestRelations}
                    </TrackedLink>
                  </div>
                  <div className="border-t border-ink/10 pt-3">
                    <p className="text-[14px] text-ink/70">
                      {footerCopy.aestheticOfficeLabel}
                    </p>
                    <TrackedLink
                      trackingType="phone"
                      phoneLine="aesthetic_office"
                      href={business.phones.aestheticOfficeHref}
                      className="inline-flex min-h-[44px] items-center text-[18px] font-semibold tabular-nums text-tide underline decoration-tide/40 underline-offset-4"
                    >
                      {business.phones.aestheticOffice}
                    </TrackedLink>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
