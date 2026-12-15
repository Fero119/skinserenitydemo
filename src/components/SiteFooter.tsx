import { Link } from 'react-router-dom';
import {
  business,
  footerCopy,
  getVagaroLinks,
  navigation,
  vagaroCopy,
} from '../content/site';
import { NewsletterSignup } from './NewsletterSignup';
import { TrackedLink } from './TrackedLink';
import { VagaroLink } from './VagaroLink';

export function SiteFooter() {
  const vagaroLinks = getVagaroLinks();
  const hasVagaroLinks = vagaroLinks.length > 0;

  return (
    <footer className="border-t border-seaglass bg-ink text-mist">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Clinic identity and contact */}
          <div
            className={`space-y-4 ${
              hasVagaroLinks ? 'lg:col-span-3' : 'lg:col-span-4'
            }`}
          >
            <p className="font-serif text-[28px] font-medium leading-tight tracking-[-0.01em] text-mist">
              {business.wordmark}
            </p>
            <p className="text-[15px] text-mist/80">{business.name}</p>

            <div className="space-y-1 text-[16px] text-mist/90">
              <p>
                <TrackedLink
                  trackingType="directions"
                  href={business.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center text-seaglass underline decoration-seaglass/45 underline-offset-4 transition-colors duration-150 hover:text-mist"
                >
                  {business.address}
                </TrackedLink>
              </p>
              <p>
                <TrackedLink
                  trackingType="email"
                  href={`mailto:${business.email}`}
                  className="inline-flex min-h-[44px] items-center break-all text-seaglass underline decoration-seaglass/45 underline-offset-4 transition-colors duration-150 hover:text-mist"
                >
                  {business.email}
                </TrackedLink>
              </p>
            </div>

            <div className="space-y-1 pt-2 text-[15px]">
              <p className="text-mist/85">
                <span>{footerCopy.guestRelationsLabel}: </span>
                <TrackedLink
                  trackingType="phone"
                  phoneLine="guest_relations"
                  href={business.phones.guestRelationsHref}
                  className="inline-flex min-h-[44px] items-center font-medium tabular-nums text-seaglass underline decoration-seaglass/45 underline-offset-4 transition-colors duration-150 hover:text-mist"
                >
                  {business.phones.guestRelations}
                </TrackedLink>
              </p>
              <p className="text-mist/85">
                <span>{footerCopy.aestheticOfficeLabel}: </span>
                <TrackedLink
                  trackingType="phone"
                  phoneLine="aesthetic_office"
                  href={business.phones.aestheticOfficeHref}
                  className="inline-flex min-h-[44px] items-center font-medium tabular-nums text-seaglass underline decoration-seaglass/45 underline-offset-4 transition-colors duration-150 hover:text-mist"
                >
                  {business.phones.aestheticOffice}
                </TrackedLink>
              </p>
            </div>
          </div>

          {/* Office hours in two neat columns */}
          <div
            className={`grid gap-8 sm:grid-cols-2 ${
              hasVagaroLinks ? 'lg:col-span-4' : 'lg:col-span-5'
            }`}
          >
            <div>
              <h2 className="font-serif text-[22px] font-medium tracking-[-0.01em] text-mist">
                {footerCopy.aestheticHoursLabel}
              </h2>
              <dl className="mt-4 space-y-2 text-[15px] text-mist/85">
                {business.hoursSummary.aesthetic.map((row) => (
                  <div
                    key={row.days}
                    className="flex items-baseline justify-between gap-3 border-b border-mist/15 pb-2"
                  >
                    <dt className="font-medium text-mist">{row.days}</dt>
                    <dd className="tabular-nums text-right text-mist/85">
                      {row.hours}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h2 className="font-serif text-[22px] font-medium tracking-[-0.01em] text-mist">
                {footerCopy.medicalHoursLabel}
              </h2>
              <dl className="mt-4 space-y-2 text-[15px] text-mist/85">
                {business.hoursSummary.medical.map((row) => (
                  <div
                    key={row.days}
                    className="flex items-baseline justify-between gap-3 border-b border-mist/15 pb-2"
                  >
                    <dt className="font-medium text-mist">{row.days}</dt>
                    <dd className="tabular-nums text-right text-mist/85">
                      {row.hours}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Navigation links (+ optional Book and shop online column when Vagaro is enabled) */}
          <div
            className={`grid gap-8 ${
              hasVagaroLinks
                ? 'grid-cols-2 sm:grid-cols-3 lg:col-span-5'
                : 'grid-cols-2 lg:col-span-3'
            }`}
          >
            <div>
              <h2 className="font-serif text-[22px] font-medium tracking-[-0.01em] text-mist">
                {footerCopy.navigationHeading}
              </h2>
              <ul className="mt-3 space-y-1">
                {navigation.footerMain.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="inline-flex min-h-[44px] items-center text-[15px] text-seaglass transition-colors duration-150 hover:text-mist"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-serif text-[22px] font-medium tracking-[-0.01em] text-mist">
                {footerCopy.legalHeading}
              </h2>
              <ul className="mt-3 space-y-1">
                {navigation.footerLegal.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="inline-flex min-h-[44px] items-center text-[15px] text-seaglass transition-colors duration-150 hover:text-mist"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {hasVagaroLinks && (
              <div className="col-span-2 sm:col-span-1">
                <h2 className="font-serif text-[22px] font-medium tracking-[-0.01em] text-mist">
                  {vagaroCopy.footerHeading}
                </h2>
                <ul className="mt-3 space-y-1">
                  {vagaroLinks.map((link) => (
                    <li key={link.key}>
                      <VagaroLink
                        link={link}
                        iconClassName="h-3.5 w-3.5 shrink-0"
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] text-seaglass transition-colors duration-150 hover:text-mist"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Footer newsletter signup */}
        <div className="mt-12">
          <NewsletterSignup variant="footer" />
        </div>

        {/* Bottom clinical disclaimer */}
        <div className="mt-10 border-t border-mist/15 pt-6">
          <p className="max-w-[62ch] text-[14px] leading-relaxed text-mist/80">
            {footerCopy.disclaimer}
          </p>
        </div>
      </div>
    </footer>
  );
}
