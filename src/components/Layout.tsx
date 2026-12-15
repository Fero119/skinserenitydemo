import { useEffect, useRef } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { navigation } from '../content/site';
import { BookingChooser } from './BookingChooser';
import { DemoBanner } from './DemoBanner';
import { MobileActionBar } from './MobileActionBar';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function Layout() {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const prefersReducedMotion = useReducedMotion();
  const isInitialRender = useRef(true);

  const focusPageHeading = () => {
    requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLHeadingElement>('main h1');
      if (heading) {
        if (!heading.hasAttribute('tabindex')) {
          heading.setAttribute('tabindex', '-1');
        }
        heading.focus({ preventScroll: true });
      }
    });
  };

  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }

    if (prefersReducedMotion) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      focusPageHeading();
    }
  }, [pathname, prefersReducedMotion]);

  const handleExitComplete = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    focusPageHeading();
  };

  return (
    <div className="flex min-h-screen flex-col bg-mist text-ink pb-[88px] md:pb-0">
      {/* Skip link as the very first focusable element */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-full focus:bg-ink focus:px-5 focus:py-2 focus:text-[16px] focus:font-semibold focus:text-pearl"
      >
        {navigation.skipToContentLabel}
      </a>

      <DemoBanner />
      <SiteHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {prefersReducedMotion ? (
          <div key={pathname}>{outlet}</div>
        ) : (
          <AnimatePresence mode="wait" onExitComplete={handleExitComplete}>
            <motion.div
              key={pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      <SiteFooter />
      <MobileActionBar />
      <BookingChooser />
    </div>
  );
}
