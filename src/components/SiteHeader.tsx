import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'motion/react';
import { Menu, Phone, X } from 'lucide-react';
import { business, footerCopy, navigation } from '../content/site';
import { useBooking } from '../context/BookingContext';
import { TapButton } from './MotionPrimitives';
import { TrackedLink } from './TrackedLink';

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

  const lastScrollYRef = useRef(0);
  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Hide on scroll down, show on scroll up (compositor-only transform; disabled for reduced motion)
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

      if (currentY <= 72) {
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

  // Trap focus, handle Escape, and lock body scroll while mobile menu panel is open
  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = requestAnimationFrame(() => {
      if (panelRef.current) {
        const focusables = getFocusableElements(panelRef.current);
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

      if (event.key === 'Tab' && panelRef.current) {
        const focusables = getFocusableElements(panelRef.current);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (!panelRef.current.contains(document.activeElement)) {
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
        className={`sticky top-0 z-40 w-full max-w-full overflow-x-clip border-b border-linen bg-stone transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          headerHidden ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 xl:gap-4 xl:px-8">
          {/* Left: 48px forest-ring SS badge + Skin Serenity serif wordmark */}
          <Link
            to="/"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 whitespace-nowrap sm:gap-3"
          >
            <span
              role="img"
              title={navigation.logoPlaceholderTitle}
              aria-label={navigation.logoPlaceholderTitle}
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-forest font-serif text-[16px] tracking-[0.06em] text-forest"
            >
              SS
            </span>
            <span className="font-serif text-[21px] font-normal tracking-[0.01em] text-forest sm:text-[23px] xl:text-[24px]">
              {business.shortName}
            </span>
          </Link>

          {/* Desktop (>=1024px): uppercase serif nav links with center-out 1px forest underline */}
          <nav
            aria-label="Primary"
            className="hidden min-w-0 items-center gap-3 lg:flex xl:gap-7"
          >
            {navigation.primary.map((item) => {
              const active = isRouteActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`nav-link relative inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center whitespace-nowrap px-1 font-serif text-[13px] tracking-[0.05em] uppercase text-forest xl:text-[14px] xl:tracking-[0.06em] ${
                    active ? 'nav-link-active' : ''
                  }`}
                >
                  {item.label}
                  <span
                    className="nav-link-line pointer-events-none absolute inset-x-1 bottom-2 h-[1px] bg-forest"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          {/* Desktop right actions: 1024-1279px icon phone + compact CTA; >=1280px full phone + full CTA */}
          <div className="hidden shrink-0 items-center gap-2.5 lg:flex xl:gap-5">
            <TrackedLink
              href={business.phones.guestRelationsHref}
              location="header"
              line="guest_relations"
              aria-label={`Call ${business.phones.guestRelations}`}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-forest/30 bg-stone text-forest transition-colors duration-200 hover:bg-linen xl:hidden"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
            </TrackedLink>
            <TrackedLink
              href={business.phones.guestRelationsHref}
              location="header"
              line="guest_relations"
              className="hidden min-h-[44px] min-w-[44px] shrink-0 items-center justify-center whitespace-nowrap px-1 font-sans text-[14px] font-semibold tabular-nums text-forest transition-opacity duration-200 hover:opacity-75 xl:inline-flex"
            >
              {business.phones.guestRelations}
            </TrackedLink>
            <TapButton
              type="button"
              onClick={() => openBookingChooser()}
              className="btn-primary header-cta-btn"
            >
              <span className="xl:hidden">Book consultation</span>
              <span className="hidden xl:inline">{navigation.ctaLabel}</span>
            </TapButton>
          </div>

          {/* Below 1024px: 44x44 hamburger button */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu-panel"
            aria-label={
              menuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-forest/30 bg-stone text-forest transition-colors duration-200 hover:bg-linen lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Full-height stone panel from the right (<1024px) */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
              onClick={handleCloseMenu}
              className="fixed inset-0 bg-charcoal/40"
              aria-hidden="true"
            />
            <motion.div
              id="mobile-menu-panel"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              initial={{ x: prefersReducedMotion ? 0 : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: prefersReducedMotion ? 0 : '100%' }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="fixed inset-y-0 right-0 flex w-full max-w-md flex-col overflow-y-auto border-l border-linen bg-stone px-6 pb-10 pt-5 shadow-[var(--shadow-floating)]"
            >
              <div className="flex items-center justify-between border-b border-linen pb-4">
                <Link
                  to="/"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-[44px] items-center gap-3"
                >
                  <span
                    role="img"
                    title={navigation.logoPlaceholderTitle}
                    aria-label={navigation.logoPlaceholderTitle}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-forest font-serif text-[15px] tracking-[0.06em] text-forest"
                  >
                    SS
                  </span>
                  <span className="font-serif text-[22px] text-forest">
                    {business.shortName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleCloseMenu}
                  aria-label="Close navigation menu"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[2px] border border-forest/30 bg-stone text-forest hover:bg-linen"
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
                      className={`flex min-h-[56px] items-center justify-between border-b border-linen font-serif text-[26px] font-normal text-forest transition-colors duration-150 hover:text-forest-dark ${
                        active
                          ? 'underline decoration-forest decoration-1 underline-offset-8'
                          : ''
                      }`}
                    >
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-8 space-y-6">
                <TapButton
                  type="button"
                  onClick={handleMobileBook}
                  className="btn-primary w-full"
                >
                  {navigation.ctaLabel}
                </TapButton>

                <div className="space-y-4 rounded-[2px] border border-linen bg-white p-5">
                  <div>
                    <p className="text-[13px] text-forest">
                      {footerCopy.guestRelationsLabel}
                    </p>
                    <TrackedLink
                      href={business.phones.guestRelationsHref}
                      location="mobile_menu"
                      line="guest_relations"
                      className="inline-flex min-h-[44px] items-center text-[17px] font-semibold tabular-nums text-forest underline decoration-forest/40 underline-offset-4"
                    >
                      {business.phones.guestRelations}
                    </TrackedLink>
                  </div>
                  <div className="border-t border-linen pt-4">
                    <p className="text-[13px] text-forest">
                      {footerCopy.aestheticOfficeLabel}
                    </p>
                    <TrackedLink
                      href={business.phones.aestheticOfficeHref}
                      location="mobile_menu"
                      line="aesthetic_office"
                      className="inline-flex min-h-[44px] items-center text-[17px] font-semibold tabular-nums text-forest underline decoration-forest/40 underline-offset-4"
                    >
                      {business.phones.aestheticOffice}
                    </TrackedLink>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
