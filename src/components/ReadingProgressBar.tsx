import { motion, useReducedMotion, useScroll } from 'motion/react';
import { useLocation } from 'react-router-dom';

function shouldShowReadingProgress(pathname: string): boolean {
  const segments = pathname.split('/').filter(Boolean);
  const isBlogArticle = segments.length === 2 && segments[0] === 'blog';
  const isTreatmentDetail =
    segments.length === 3 && segments[0] === 'treatments';
  return isBlogArticle || isTreatmentDetail;
}

/**
 * Thin 2px seaglass reading-progress line rendered directly under the sticky
 * header on blog articles and treatment detail pages. Uses compositor-only scaleX.
 */
export function ReadingProgressBar() {
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  if (prefersReducedMotion || !shouldShowReadingProgress(pathname)) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress }}
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-seaglass"
    />
  );
}
