import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type HTMLMotionProps,
} from 'motion/react';

const CALM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MotionRouterLink = motion.create(Link);

/**
 * Thin 48px line that draws in horizontally (scaleX 0 -> 1, once, 600ms)
 * under centred section H2 titles when entering the viewport.
 */
interface CenteredSectionRuleProps {
  tone?: 'forest' | 'sage';
  className?: string;
}

export function CenteredSectionRule({
  tone = 'forest',
  className = '',
}: CenteredSectionRuleProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.span
      aria-hidden="true"
      initial={
        prefersReducedMotion
          ? { scaleX: 1, opacity: 1 }
          : { scaleX: 0, opacity: 0 }
      }
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.6,
        ease: CALM_EASE,
      }}
      className={`mx-auto mt-4 block h-[1px] w-12 origin-center ${
        tone === 'sage' ? 'bg-sage' : 'bg-forest'
      } ${className}`}
    />
  );
}

/**
 * Motion button with calm scale 0.97 tactile press feedback (disabled under reduced motion).
 */
export function TapButton({
  whileTap,
  transition,
  disabled,
  ...props
}: HTMLMotionProps<'button'>) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      disabled={disabled}
      whileTap={
        prefersReducedMotion || disabled ? undefined : (whileTap ?? { scale: 0.97 })
      }
      transition={
        transition ?? {
          duration: prefersReducedMotion ? 0 : 0.12,
          ease: CALM_EASE,
        }
      }
      {...props}
    />
  );
}

/**
 * Motion React Router Link for button-styled links with whileTap scale 0.97.
 */
export function TapLink({
  whileTap,
  transition,
  ...props
}: ComponentPropsWithoutRef<typeof MotionRouterLink>) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <MotionRouterLink
      whileTap={prefersReducedMotion ? undefined : (whileTap ?? { scale: 0.97 })}
      transition={
        transition ?? {
          duration: prefersReducedMotion ? 0 : 0.12,
          ease: CALM_EASE,
        }
      }
      {...props}
    />
  );
}

/**
 * Motion anchor for external button-styled links (e.g. Zocdoc) with whileTap scale 0.97.
 */
export function TapAnchor({
  whileTap,
  transition,
  ...props
}: HTMLMotionProps<'a'>) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.a
      whileTap={prefersReducedMotion ? undefined : (whileTap ?? { scale: 0.97 })}
      transition={
        transition ?? {
          duration: prefersReducedMotion ? 0 : 0.12,
          ease: CALM_EASE,
        }
      }
      {...props}
    />
  );
}

/**
 * Decorative stone texture strip with gentle desktop-only vertical parallax
 * (translateY -6% to 6% via useScroll). Completely static on mobile and under reduced motion.
 */
interface ParallaxStoneStripProps {
  src: string;
  width: number;
  height: number;
}

export function ParallaxStoneStrip({
  src,
  width,
  height,
}: ParallaxStoneStripProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (event: MediaQueryListEvent) =>
      setIsDesktop(event.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  const enableParallax = isDesktop && !prefersReducedMotion;

  return (
    <div
      ref={containerRef}
      className="relative z-10 h-[360px] w-full overflow-hidden border-b border-linen bg-stone"
    >
      <figure className="relative h-full w-full overflow-hidden bg-stone">
        {enableParallax ? (
          <motion.div
            style={{ y: parallaxY }}
            className="absolute inset-x-0 -inset-y-[10%] will-change-transform"
          >
            <img
              src={src}
              alt=""
              width={width}
              height={height}
              decoding="async"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </motion.div>
        ) : (
          <img
            src={src}
            alt=""
            width={width}
            height={height}
            decoding="async"
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        )}
        <figcaption className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-full bg-stone/92 px-3 py-1 font-sans text-[12px] leading-none text-forest">
          Illustrative image
        </figcaption>
      </figure>
    </div>
  );
}
