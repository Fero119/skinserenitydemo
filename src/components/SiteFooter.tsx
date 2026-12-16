import { Link } from 'react-router-dom';
import { business, footerCopy, navigation } from '../content/site';
import { NewsletterSignup } from './NewsletterSignup';
import { TrackedLink } from './TrackedLink';

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-sage bg-footer text-stone">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-3">
          {/* Column 1: Contact */}
          <div className="space-y-4">
            <h2 className="font-serif text-[20px] font-normal tracking-[0.06em] uppercase text-sage">
              {footerCopy.contactHeading}
            </h2>
            <p className="font-serif text-[24px] font-normal text-stone">
              {business.shortName}
            </p>
            <p className="text-[14px] text-stone/80">{business.name}</p>

            <div className="space-y-1 text-[15px] text-stone/90">
              <p>
                <TrackedLink
                  href={business.mapsUrl}
                  location="footer"
                  showExternalIcon
                  srOnlyNewTabNotice
                  className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 text-stone underline decoration-sage/60 underline-offset-4 transition-colors duration-150 hover:text-sage"
                >
                  <span>{business.address}</span>
                </TrackedLink>
              </p>
              <p>
                <TrackedLink
                  href={`mailto:${business.email}`}
                  location="footer"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center break-all text-stone underline decoration-sage/60 underline-offset-4 transition-colors duration-150 hover:text-sage"
                >
                  {business.email}
                </TrackedLink>
              </p>
            </div>

            <div className="space-y-1 pt-1 text-[15px]">
              <p className="text-stone/85">
                <span>{footerCopy.guestRelationsLabel}: </span>
                <TrackedLink
                  href={business.phones.guestRelationsHref}
                  location="footer"
                  line="guest_relations"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center font-semibold tabular-nums text-stone underline decoration-sage/60 underline-offset-4 transition-colors duration-150 hover:text-sage"
                >
                  {business.phones.guestRelations}
                </TrackedLink>
              </p>
              <p className="text-stone/85">
                <span>{footerCopy.aestheticOfficeLabel}: </span>
                <TrackedLink
                  href={business.phones.aestheticOfficeHref}
                  location="footer"
                  line="aesthetic_office"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center font-semibold tabular-nums text-stone underline decoration-sage/60 underline-offset-4 transition-colors duration-150 hover:text-sage"
                >
                  {business.phones.aestheticOffice}
                </TrackedLink>
              </p>
            </div>
          </div>

          {/* Column 2: Hours */}
          <div className="space-y-6">
            <h2 className="font-serif text-[20px] font-normal tracking-[0.06em] uppercase text-sage">
              {footerCopy.hoursHeading}
            </h2>

            <div>
              <h3 className="font-serif text-[18px] font-normal text-stone">
                {footerCopy.aestheticHoursLabel}
              </h3>
              <dl className="mt-3 space-y-2 text-[14px] text-stone/85">
                {business.hoursSummary.aesthetic.map((row) => (
                  <div
                    key={row.days}
                    className="flex items-baseline justify-between gap-4 border-b border-stone/15 pb-2"
                  >
                    <dt>{row.days}</dt>
                    <dd className="tabular-nums text-right">{row.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h3 className="font-serif text-[18px] font-normal text-stone">
                {footerCopy.medicalHoursLabel}
              </h3>
              <dl className="mt-3 space-y-2 text-[14px] text-stone/85">
                {business.hoursSummary.medical.map((row) => (
                  <div
                    key={row.days}
                    className="flex items-baseline justify-between gap-4 border-b border-stone/15 pb-2"
                  >
                    <dt>{row.days}</dt>
                    <dd className="tabular-nums text-right">{row.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Column 3: Links */}
          <div className="space-y-4">
            <h2 className="font-serif text-[20px] font-normal tracking-[0.06em] uppercase text-sage">
              {footerCopy.linksHeading}
            </h2>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-0.5 sm:grid-cols-1 md:grid-cols-2">
              {navigation.footerLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center text-[15px] text-stone transition-colors duration-150 hover:text-sage"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer newsletter signup */}
        <NewsletterSignup variant="footer" />

        {/* Bottom clinical disclaimer */}
        <div className="mt-10 border-t border-stone/15 pt-6">
          <p className="max-w-[68ch] text-[14px] leading-relaxed text-stone/80">
            {footerCopy.disclaimer}
          </p>
        </div>
      </div>
    </footer>
  );
}
