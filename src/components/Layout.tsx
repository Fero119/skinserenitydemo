import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { navigation } from '../content/site';
import { BookingChooser } from './BookingChooser';
import { DemoBanner } from './DemoBanner';
import { MobileActionBar } from './MobileActionBar';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function Layout() {
  const { pathname, search } = useLocation();
  const navigationType = useNavigationType();
  const outlet = useOutlet();
  const prefersReducedMotion = useReducedMotion();

  const routeKey = pathname + search;
  const initialRouteRef = useRef(routeKey);
  const hasNavigatedRef = useRef(false);

  if (routeKey !== initialRouteRef.current) {
    hasNavigatedRef.current = true;
  }

  useEffect(() => {
    if (routeKey !== initialRouteRef.current) {
      hasNavigatedRef.current = true;
    }
  }, [routeKey]);

  // Browser back/forward (POP) uses a simple 200ms fade; forward internal links swap cleanly beneath the sage ripple; reduced motion is instant
  const usePopFade =
    !prefersReducedMotion &&
    hasNavigatedRef.current &&
    navigationType === 'POP';

  return (
    <div className="relative flex min-h-screen flex-col bg-stone pb-[92px] text-charcoal md:pb-0">
      <a href="#main-content" className="skip-link">
        {navigation.skipToContentLabel}
      </a>

      <DemoBanner />
      <SiteHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="relative flex-1 focus:outline-none"
      >
        <div
          key={routeKey}
          data-page-transition={usePopFade ? 'pop-fade' : 'direct'}
          className={usePopFade ? 'page-pop-fade' : undefined}
        >
          {outlet}
        </div>
      </main>

      <SiteFooter />
      <MobileActionBar />
      <BookingChooser />
    </div>
  );
}
