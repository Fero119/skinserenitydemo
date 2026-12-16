import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';

const EXPAND_DURATION_MS = 550;
const FADE_DURATION_MS = 300;
const RIPPLE_EASE: [number, number, number, number] = [0.32, 0.08, 0.24, 1];
const FADE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RippleState {
  id: number;
  x: number;
  y: number;
  phase: 'expanding' | 'fading';
}

function isReducedMotionActive(hookValue: boolean | null): boolean {
  if (hookValue) return true;
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function focusMainHeading(): void {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLHeadingElement>('main h1');
      if (!heading) return;
      if (!heading.hasAttribute('tabindex')) {
        heading.setAttribute('tabindex', '-1');
      }
      heading.focus({ preventScroll: true });
    });
  });
}

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [ripple, setRipple] = useState<RippleState | null>(null);

  const rippleIdRef = useRef(0);
  const expandTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const pendingTargetRef = useRef<string | null>(null);
  const lastTriggerRef = useRef<'ripple' | null>(null);
  const lastKeyEnterMsRef = useRef<number>(-1000);
  const prevRouteRef = useRef<string>(location.pathname + location.search);

  const clearTimers = useCallback(() => {
    if (expandTimerRef.current !== null) {
      window.clearTimeout(expandTimerRef.current);
      expandTimerRef.current = null;
    }
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (fadeRafRef.current !== null) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Track Enter keydown so keyboard-activated internal links reliably grow from the link's centre
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        lastKeyEnterMsRef.current = performance.now();
      }
    };
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, []);

  // Intercept internal link clicks in capture phase before React Router's bubble-phase <Link> handler
  useEffect(() => {
    const handleCaptureClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const targetEl = event.target as Element | null;
      const anchor = targetEl?.closest<HTMLAnchorElement>('a[href]');
      if (!anchor) return;

      if (anchor.hasAttribute('download')) return;
      if (anchor.target && anchor.target !== '_self') return;

      const rawHref = anchor.getAttribute('href') ?? '';
      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.startsWith('tel:') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('javascript:')
      ) {
        return;
      }

      let parsedUrl: URL;
      try {
        parsedUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (parsedUrl.origin !== window.location.origin) return;

      const currentRoute = window.location.pathname + window.location.search;
      const nextRoute = parsedUrl.pathname + parsedUrl.search;
      const nextFull = nextRoute + parsedUrl.hash;

      // Same page (or same-page hash jump): let native/default behavior run
      if (nextRoute === currentRoute) return;

      // Reduced motion: no circle, instant native React Router navigation
      if (isReducedMotionActive(prefersReducedMotion)) {
        return;
      }

      // Prevent immediate navigation so the sage circle expands over the current page first
      event.preventDefault();

      // Ignore duplicate rapid click on the exact same pending route so total block stays <= 550ms
      if (
        pendingTargetRef.current === nextFull &&
        expandTimerRef.current !== null
      ) {
        return;
      }

      clearTimers();

      // Determine origin: keyboard Enter -> link centre; pointer click -> click point
      const isKeyboardActivation =
        event.detail === 0 ||
        (event.clientX === 0 && event.clientY === 0) ||
        performance.now() - lastKeyEnterMsRef.current < 140;

      let originX: number;
      let originY: number;
      if (isKeyboardActivation) {
        const rect = anchor.getBoundingClientRect();
        originX = Math.round(rect.left + rect.width * 0.5);
        originY = Math.round(rect.top + rect.height * 0.5);
      } else {
        originX = Math.round(event.clientX);
        originY = Math.round(event.clientY);
      }

      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      originX = Math.min(vw, Math.max(0, originX));
      originY = Math.min(vh, Math.max(0, originY));

      rippleIdRef.current += 1;
      const runId = rippleIdRef.current;
      pendingTargetRef.current = nextFull;

      setRipple({
        id: runId,
        x: originX,
        y: originY,
        phase: 'expanding',
      });

      // Commit route strictly at 550ms (never blocking a click longer than 600ms)
      expandTimerRef.current = window.setTimeout(() => {
        expandTimerRef.current = null;
        pendingTargetRef.current = null;
        lastTriggerRef.current = 'ripple';
        navigate(nextFull);
      }, EXPAND_DURATION_MS);
    };

    document.addEventListener('click', handleCaptureClick, true);
    return () => document.removeEventListener('click', handleCaptureClick, true);
  }, [prefersReducedMotion, navigate, clearTimers]);

  // Handle post-navigation scroll-to-top, H1 focus, and ripple fade-out (300ms)
  useEffect(() => {
    const currentRoute = location.pathname + location.search;
    if (currentRoute === prevRouteRef.current) {
      return;
    }
    prevRouteRef.current = currentRoute;

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    focusMainHeading();

    if (lastTriggerRef.current === 'ripple') {
      lastTriggerRef.current = null;
      // Start 300ms fade-out once the new route is painted underneath
      fadeRafRef.current = requestAnimationFrame(() => {
        fadeRafRef.current = null;
        setRipple((prev) => (prev ? { ...prev, phase: 'fading' } : null));
        fadeTimerRef.current = window.setTimeout(() => {
          fadeTimerRef.current = null;
          setRipple(null);
        }, FADE_DURATION_MS + 30);
      });
    } else {
      // Browser back/forward (POP) or reduced-motion change: clear any lingering ripple immediately
      clearTimers();
      pendingTargetRef.current = null;
      setRipple(null);
    }
  }, [location.pathname, location.search, clearTimers]);

  return (
    <>
      {children}

      {ripple && (
        <motion.div
          key={ripple.id}
          data-ripple-transition={ripple.phase}
          data-ripple-origin={`${ripple.x},${ripple.y}`}
          aria-hidden="true"
          initial={{
            clipPath: `circle(0% at ${ripple.x}px ${ripple.y}px)`,
            opacity: 1,
          }}
          animate={
            ripple.phase === 'expanding'
              ? {
                  clipPath: `circle(150% at ${ripple.x}px ${ripple.y}px)`,
                  opacity: 1,
                }
              : {
                  clipPath: `circle(150% at ${ripple.x}px ${ripple.y}px)`,
                  opacity: 0,
                }
          }
          transition={
            ripple.phase === 'expanding'
              ? { duration: EXPAND_DURATION_MS / 1000, ease: RIPPLE_EASE }
              : { duration: FADE_DURATION_MS / 1000, ease: FADE_EASE }
          }
          className="pointer-events-none fixed inset-0 z-[70] bg-sage will-change-[clip-path,opacity]"
        />
      )}
    </>
  );
}
