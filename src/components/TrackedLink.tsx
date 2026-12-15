import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';
import { ExternalLink as ExternalLinkIcon } from 'lucide-react';
import {
  trackEvent,
  type AnalyticsEventName,
  type AnalyticsEventParams,
} from '../lib/analytics';

type TrackedLinkKind = 'phone' | 'email' | 'directions' | 'external';

interface TrackedLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: ReactNode;
  kind?: TrackedLinkKind;
  location?: string;
  line?: 'guest_relations' | 'aesthetic_office' | 'medical_office';
  eventName?: AnalyticsEventName;
  eventParams?: AnalyticsEventParams;
  secondaryEvent?: {
    name: AnalyticsEventName;
    params?: AnalyticsEventParams;
  };
  showExternalIcon?: boolean;
  iconClassName?: string;
  srOnlyNewTabNotice?: boolean;
}

function inferKind(href: string): TrackedLinkKind {
  if (href.startsWith('tel:')) return 'phone';
  if (href.startsWith('mailto:')) return 'email';
  if (href.includes('google.com/maps') || href.includes('maps.google.com')) {
    return 'directions';
  }
  return 'external';
}

function defaultEventForKind(
  kind: TrackedLinkKind
): AnalyticsEventName | undefined {
  switch (kind) {
    case 'phone':
      return 'phone_click';
    case 'email':
      return 'email_click';
    case 'directions':
      return 'directions_click';
    default:
      return undefined;
  }
}

/**
 * Routes every tel:, mailto:, and Google Maps link through centralized event
 * tracking without sending any user-entered or health-related values.
 */
export function TrackedLink({
  href,
  children,
  kind,
  location,
  line,
  eventName,
  eventParams,
  secondaryEvent,
  showExternalIcon = false,
  iconClassName = 'h-3.5 w-3.5 shrink-0',
  srOnlyNewTabNotice = false,
  target,
  rel,
  onClick,
  className,
  ...rest
}: TrackedLinkProps) {
  const prefersReducedMotion = useReducedMotion();
  const resolvedKind = kind ?? inferKind(href);
  const resolvedEvent = eventName ?? defaultEventForKind(resolvedKind);
  const isNewTab =
    target === '_blank' ||
    resolvedKind === 'directions' ||
    resolvedKind === 'external';

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (resolvedEvent) {
      const mergedParams: AnalyticsEventParams = {
        ...(location ? { location } : {}),
        ...(line ? { line } : {}),
        ...(eventParams ?? {}),
      };
      trackEvent(
        resolvedEvent,
        Object.keys(mergedParams).length > 0 ? mergedParams : undefined
      );
    }

    if (secondaryEvent) {
      trackEvent(secondaryEvent.name, secondaryEvent.params);
    }

    onClick?.(event);
  };

  const isButtonStyled =
    typeof className === 'string' &&
    (className.includes('btn-primary') || className.includes('btn-secondary'));

  const innerContent = (
    <>
      {children}
      {showExternalIcon && (
        <ExternalLinkIcon className={iconClassName} aria-hidden="true" />
      )}
      {isNewTab && srOnlyNewTabNotice && (
        <span className="sr-only"> (opens in a new tab)</span>
      )}
    </>
  );

  if (isButtonStyled) {
    return (
      <motion.a
        href={href}
        target={isNewTab ? '_blank' : target}
        rel={isNewTab ? (rel ?? 'noopener noreferrer') : rel}
        onClick={handleClick}
        className={className}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.12,
          ease: [0.22, 1, 0.36, 1],
        }}
        {...(rest as Omit<HTMLMotionProps<'a'>, 'href' | 'children' | 'onClick'>)}
      >
        {innerContent}
      </motion.a>
    );
  }

  return (
    <a
      href={href}
      target={isNewTab ? '_blank' : target}
      rel={isNewTab ? (rel ?? 'noopener noreferrer') : rel}
      onClick={handleClick}
      className={className}
      {...rest}
    >
      {innerContent}
    </a>
  );
}
