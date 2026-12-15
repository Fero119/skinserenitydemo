import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

interface EditorialRevealProps {
  children: ReactNode;
  className?: string;
}

/**
 * Calm editorial scroll reveal (opacity 0 -> 1, y 24 -> 0, once, 600ms).
 * Used ONLY on the Provider section and Final CTA band.
 */
export function EditorialReveal({ children, className }: EditorialRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
