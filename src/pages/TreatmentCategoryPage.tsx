import { Link, useParams } from 'react-router-dom';
import {
  business,
  getCategoryBySlug,
  getTreatmentsByCategory,
  homeCopy,
  navigation,
  treatmentsCopy,
} from '../content/site';
import { useBooking } from '../context/BookingContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { IllustrativeImage } from '../components/IllustrativeImage';
import {
  CenteredSectionRule,
  TapButton,
  TapLink,
} from '../components/MotionPrimitives';
import { TrackedLink } from '../components/TrackedLink';
import { NotFoundPage } from './NotFoundPage';

export function TreatmentCategoryPage() {
  const { category } = useParams<{ category: string }>();
  const matched = getCategoryBySlug(category);
  const { openBookingChooser } = useBooking();

  useDocumentMeta(
    matched
      ? `${matched.name} | Skin Serenity, Brooklyn`
      : 'Page Not Found | Skin Serenity, Brooklyn',
    matched
      ? `${matched.name} at Skin Serenity in Bay Ridge, Brooklyn. Every treatment starts with a complimentary consultation.`
      : 'The requested treatment category could not be found.'
  );

  if (!matched) {
    return <NotFoundPage />;
  }

  const items = getTreatmentsByCategory(matched.slug);

  return (
    <div>
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="border-b border-linen bg-stone px-4 py-3.5 sm:px-6 lg:px-8"
      >
        <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 text-[14px] text-forest">
          <li>
            <Link
              to="/"
              className="underline underline-offset-4 hover:opacity-75"
            >
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              to="/treatments"
              className="underline underline-offset-4 hover:opacity-75"
            >
              Treatments
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-charcoal">
            {matched.name}
          </li>
        </ol>
      </nav>

      {/* Header & cards */}
      <section className="bg-stone py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="prose-measure space-y-4 lg:col-span-7">
              <h1 tabIndex={-1}>{matched.name}</h1>
              <p className="text-[16px] text-forest">
                {items.length} {items.length === 1 ? 'treatment' : 'treatments'}{' '}
                · Every treatment starts with a complimentary consultation.
              </p>
            </div>
            <div className="lg:col-span-5">
              <IllustrativeImage
                src={matched.image.src}
                alt={matched.image.alt}
                width={matched.image.width}
                height={matched.image.height}
                className="aspect-[3/2] w-full border border-linen"
              />
            </div>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {items.map((item) => (
              <article
                key={item.slug}
                className="card-interactive flex flex-col justify-between rounded-[2px] border border-linen bg-white p-6 sm:p-8"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h2 className="font-serif text-[22px] font-normal leading-snug text-forest">
                      {item.name}
                    </h2>
                    {item.status === 'pending' && (
                      <span className="inline-block shrink-0 rounded-[2px] border border-forest px-2.5 py-0.5 font-sans text-[12px] leading-snug text-forest">
                        {treatmentsCopy.pendingBadge}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-[15px] leading-[1.7] text-charcoal/90">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-6 flex justify-end">
                  <TapLink
                    to={`/treatments/${item.categorySlug}/${item.slug}`}
                    className="btn-primary"
                  >
                    Learn more
                  </TapLink>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12">
            <TapLink to="/treatments" className="btn-secondary">
              Browse all treatments
            </TapLink>
          </div>
        </div>
      </section>

      {/* Final CTA band */}
      <section className="dark-surface bg-forest py-20 text-stone lg:py-24">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-stone">{homeCopy.finalCta.heading}</h2>
          <CenteredSectionRule tone="sage" />
          <div className="mt-8 flex flex-col items-center gap-4">
            <TapButton
              type="button"
              onClick={() => openBookingChooser()}
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-[2px] bg-sage px-[28px] font-serif text-[15px] font-normal tracking-[0.06em] uppercase text-charcoal transition-colors duration-200 hover:bg-stone hover:text-charcoal"
            >
              {navigation.ctaLabel}
            </TapButton>
            <TrackedLink
              href={business.phones.guestRelationsHref}
              location="category_final_cta"
              line="guest_relations"
              className="inline-flex min-h-[44px] items-center font-sans text-[15px] font-semibold tabular-nums text-stone underline decoration-stone/70 underline-offset-4 transition-colors duration-150 hover:text-white"
            >
              Call {business.phones.guestRelations}
            </TrackedLink>
          </div>
        </div>
      </section>
    </div>
  );
}
