import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  business,
  getCategoryBySlug,
  getTreatmentBySlugs,
  getTreatmentsByCategory,
  navigation,
  treatmentsCopy,
} from '../content/site';
import { useBooking } from '../context/BookingContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { trackEvent } from '../lib/analytics';
import { FaqAccordion } from '../components/FaqAccordion';
import { TapButton, TapLink } from '../components/MotionPrimitives';
import { TrackedLink } from '../components/TrackedLink';
import { NotFoundPage } from './NotFoundPage';

export function TreatmentDetailPage() {
  const { category, slug } = useParams<{ category: string; slug: string }>();
  const treatment = getTreatmentBySlugs(category, slug);
  const categoryMeta = getCategoryBySlug(category);
  const { openBookingChooser } = useBooking();

  useDocumentMeta(
    treatment
      ? `${treatment.name} | Skin Serenity, Brooklyn`
      : 'Page Not Found | Skin Serenity, Brooklyn',
    treatment
      ? `${treatment.name} at Skin Serenity in Bay Ridge, Brooklyn. Start with a complimentary consultation with our physician-led team.`
      : 'The requested treatment page could not be found.'
  );

  useEffect(() => {
    if (treatment) {
      trackEvent('treatment_detail_view', {
        slug: treatment.slug,
        category: treatment.categorySlug,
      });
    }
  }, [treatment]);

  if (!treatment || !categoryMeta) {
    return <NotFoundPage />;
  }

  const details = treatment.details;
  const relatedTreatments = getTreatmentsByCategory(categoryMeta.slug)
    .filter((item) => item.slug !== treatment.slug)
    .slice(0, 3);

  return (
    <div>
      {/* Full-width 21:9 category image banner; H1 overlays in white serif on desktop, sits below image on mobile */}
      <div className="relative bg-stone">
        <figure className="relative aspect-[21/9] min-h-[200px] max-h-[420px] w-full overflow-hidden bg-forest/85">
          <img
            src={categoryMeta.image.src}
            alt={categoryMeta.image.alt}
            width={categoryMeta.image.width}
            height={categoryMeta.image.height}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-charcoal/60 via-charcoal/68 to-charcoal/60"
            aria-hidden="true"
          />
          <figcaption className="pointer-events-none absolute bottom-3 left-3 z-20 rounded-full bg-stone/92 px-3 py-1 font-sans text-[12px] leading-none text-forest">
            Illustrative image
          </figcaption>
        </figure>

        {/* Single H1: below image on mobile, centred in white serif over dark overlay on desktop */}
        <div className="bg-stone px-4 pb-4 pt-7 sm:px-6 md:pointer-events-none md:absolute md:inset-0 md:z-20 md:flex md:items-center md:justify-center md:bg-transparent md:p-8">
          <h1
            tabIndex={-1}
            className="text-left text-forest md:text-center md:text-white"
          >
            {treatment.name}
          </h1>
        </div>
      </div>

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="border-y border-linen bg-stone px-4 py-1 sm:px-6 lg:px-8"
      >
        <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-1.5 text-[14px] text-forest">
          <li>
            <Link
              to="/"
              className="inline-flex min-h-[44px] min-w-[44px] items-center underline underline-offset-4 hover:opacity-75"
            >
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              to="/treatments"
              className="inline-flex min-h-[44px] min-w-[44px] items-center underline underline-offset-4 hover:opacity-75"
            >
              Treatments
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              to={`/treatments/${categoryMeta.slug}`}
              className="inline-flex min-h-[44px] min-w-[44px] items-center underline underline-offset-4 hover:opacity-75"
            >
              {categoryMeta.name}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-charcoal">
            {treatment.name}
          </li>
        </ol>
      </nav>

      {/* Main white band: single 68ch column + desktop sticky stone card on right */}
      <section className="border-b border-linen bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="prose-measure space-y-10 lg:col-span-8">
              {treatment.status === 'pending' ? (
                <>
                  <div>
                    <h2>Overview</h2>
                    <p className="mt-4 text-[17px] leading-[1.7] text-charcoal">
                      {treatment.summary}
                    </p>
                  </div>

                  <div className="rounded-[2px] border border-linen bg-stone p-6 sm:p-8">
                    <p className="text-[16px] leading-[1.7] text-charcoal">
                      Full details for {treatment.name} are being reviewed by
                      our medical provider before we publish them. Ask about it
                      at your free consultation, or call{' '}
                      <TrackedLink
                        href={business.phones.guestRelationsHref}
                        location="treatment_detail_pending"
                        line="guest_relations"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center font-semibold tabular-nums text-forest underline underline-offset-4"
                      >
                        {business.phones.guestRelations}
                      </TrackedLink>
                      .
                    </p>
                  </div>
                </>
              ) : (
                <>
                  {details?.overview && (
                    <div>
                      <h2>Overview</h2>
                      <p className="mt-4 text-[17px] leading-[1.7] text-charcoal">
                        {details.overview}
                      </p>
                    </div>
                  )}

                  {details?.usedFor && (
                    <div className="border-t border-linen pt-8">
                      <h2>What it&apos;s used for</h2>
                      <p className="mt-4 text-[16px] leading-[1.7] text-charcoal">
                        {details.usedFor}
                      </p>
                    </div>
                  )}

                  {details?.whoMayBeCandidate && (
                    <div className="border-t border-linen pt-8">
                      <h2>Who may be a candidate</h2>
                      <p className="mt-4 text-[16px] leading-[1.7] text-charcoal">
                        {details.whoMayBeCandidate}
                      </p>
                    </div>
                  )}

                  {details?.whatToExpect && (
                    <div className="border-t border-linen pt-8">
                      <h2>What to expect</h2>
                      <p className="mt-4 text-[16px] leading-[1.7] text-charcoal">
                        {details.whatToExpect}
                      </p>
                    </div>
                  )}

                  {details?.possibleSideEffects && (
                    <div className="border-t border-linen pt-8">
                      <h2>Possible side effects</h2>
                      <p className="mt-4 text-[16px] leading-[1.7] text-charcoal">
                        {details.possibleSideEffects}
                      </p>
                    </div>
                  )}

                  {details?.aftercare && (
                    <div className="border-t border-linen pt-8">
                      <h2>Aftercare</h2>
                      <p className="mt-4 text-[16px] leading-[1.7] text-charcoal">
                        {details.aftercare}
                      </p>
                    </div>
                  )}

                  {details?.faqs && details.faqs.length > 0 && (
                    <div className="border-t border-linen pt-8">
                      <h2>FAQs</h2>
                      <div className="mt-5">
                        <FaqAccordion items={details.faqs} />
                      </div>
                    </div>
                  )}

                  {details?.disclaimer && (
                    <div className="border-t border-linen pt-8">
                      <h2>Disclaimer</h2>
                      <p className="mt-3 text-[15px] leading-[1.7] text-charcoal/85">
                        {details.disclaimer}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Sticky stone card on desktop right */}
            <aside className="rounded-[2px] border border-linen bg-stone p-6 sm:p-8 lg:sticky lg:top-[104px] lg:col-span-4">
              <h3>{treatment.name}</h3>
              <p className="mt-2 text-[15px] text-charcoal/85">
                {treatmentsCopy.stickySubtext}
              </p>

              <div className="mt-6 space-y-3">
                <TapButton
                  type="button"
                  onClick={() =>
                    openBookingChooser({
                      treatmentName: treatment.name,
                      initialInterest: treatment.category,
                    })
                  }
                  className="btn-primary w-full"
                >
                  {navigation.ctaLabel}
                </TapButton>
                <TrackedLink
                  href={business.phones.guestRelationsHref}
                  location="treatment_detail_sidebar"
                  line="guest_relations"
                  className="inline-flex min-h-[44px] w-full items-center justify-center font-sans text-[15px] font-semibold tabular-nums text-forest underline decoration-forest/50 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                >
                  Call {business.phones.guestRelations}
                </TrackedLink>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Related treatments from the same category */}
      {relatedTreatments.length > 0 && (
        <section className="bg-stone py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2>{treatmentsCopy.relatedHeading}</h2>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {relatedTreatments.map((related) => (
                <article
                  key={related.slug}
                  className="card-interactive flex flex-col justify-between rounded-[2px] border border-linen bg-white p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-serif text-[22px] font-normal text-forest">
                        {related.name}
                      </h3>
                      {related.status === 'pending' && (
                        <span className="inline-block rounded-[2px] border border-forest px-2.5 py-0.5 font-sans text-[12px] text-forest">
                          {treatmentsCopy.pendingBadge}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-[15px] leading-[1.7] text-charcoal/85">
                      {related.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <TapLink
                      to={`/treatments/${related.categorySlug}/${related.slug}`}
                      className="btn-primary"
                    >
                      Learn more
                    </TapLink>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
