import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { trackEvent } from '../lib/analytics';

export type TrackedLinkType = 'phone' | 'email' | 'directions';
export type PhoneLineName =
  | 'guest_relations'
  | 'aesthetic_office'
  | 'medical_office';

export interface TrackedLinkProps
  extends AnchorHTMLAttributes<HTMLAnchorElement> {
  trackingType: TrackedLinkType;
  phoneLine?: PhoneLineName;
}

/**
 * Anchor wrapper that tracks tel:, mailto:, and directions clicks through
 * src/lib/analytics.ts without transmitting any personal information.
 */
export function TrackedLink({
  trackingType,
  phoneLine = 'guest_relations',
  onClick,
  children,
  ...anchorProps
}: TrackedLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (trackingType === 'phone') {
      trackEvent('phone_click', { line: phoneLine });
    } else if (trackingType === 'email') {
      trackEvent('email_click');
    } else if (trackingType === 'directions') {
      trackEvent('directions_click');
    }
    onClick?.(event);
  };

  return (
    <a {...anchorProps} onClick={handleClick}>
      {children}
    </a>
  );
}
