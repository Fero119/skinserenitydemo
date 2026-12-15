import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { vagaroCopy, type VagaroLink as VagaroLinkItem } from '../content/site';
import { trackEvent } from '../lib/analytics';

interface VagaroLinkProps {
  link: VagaroLinkItem;
  className?: string;
  iconClassName?: string;
  showIcon?: boolean;
  children?: ReactNode;
}

/**
 * Renders an external Vagaro link with consistent security attributes,
 * screen-reader announcement, external-link icon, and analytics tracking.
 */
export function VagaroLink({
  link,
  className = '',
  iconClassName = 'h-4 w-4 shrink-0',
  showIcon = true,
  children,
}: VagaroLinkProps) {
  const { pathname } = useLocation();

  const handleClick = () => {
    trackEvent('booking_cta_click', {
      page: pathname,
      destination: `vagaro_${link.key}`,
    });
  };

  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={className}
    >
      {children ?? <span>{link.label}</span>}
      {showIcon && <ExternalLink className={iconClassName} aria-hidden="true" />}
      <span className="sr-only"> {vagaroCopy.srNewTabSuffix}</span>
    </a>
  );
}
