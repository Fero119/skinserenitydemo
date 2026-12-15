import type { AnchorHTMLAttributes, ReactNode } from 'react';
import type {
  AnalyticsEventName,
  AnalyticsEventParams,
} from '../lib/analytics';
import { TrackedLink } from './TrackedLink';

interface ExternalLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'target' | 'rel'> {
  href: string;
  children: ReactNode;
  iconClassName?: string;
  eventName?: AnalyticsEventName;
  eventParams?: AnalyticsEventParams;
}

export function ExternalLink({
  href,
  children,
  className = '',
  iconClassName = 'h-3.5 w-3.5 shrink-0',
  eventName,
  eventParams,
  ...rest
}: ExternalLinkProps) {
  return (
    <TrackedLink
      href={href}
      eventName={eventName}
      eventParams={eventParams}
      showExternalIcon
      iconClassName={iconClassName}
      srOnlyNewTabNotice
      className={className}
      {...rest}
    >
      <span>{children}</span>
    </TrackedLink>
  );
}
