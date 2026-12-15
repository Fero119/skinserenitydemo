import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  business,
  getCategoryBySlug,
  getRelatedTreatments,
  getTreatmentBySlug,
  getTreatmentSeoMeta,
  treatmentsCopy,
} from '../content/site';
import { useBooking } from '../context/BookingContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { trackEvent } from '../lib/analytics';
import { FaqAccordion } from '../components/FaqAccordion';
import { IllustrativeBadge } from '../components/IllustrativeBadge';
import { TrackedLink } from '../components/TrackedLink';
import { NotFoundPage } from './NotFoundPage';

export function TreatmentDetailPage() {
  const { category, slug } = useParams();
  const { openBookingChooser } = useBooking();

  const treatment = getTreatmentBySlug(category, slug);
  const categoryMeta = getCategoryBySlug(treatment?.categorySlug);
  const meta = treatment
    ? getTreatmentSeoMeta(treatment)
    : { title: '', description: '' };

  useDocumentMeta({ ...meta, enabled: Boolean(treatment) });

  useEffect(() => {
    if (!treatment) return;
    trackEvent('treatment_detail_view', {
      slug: treatment.slug,
      category: treatment.categorySlug,
    });
  }, [treatment]);

  if (!treatment) {
    return <NotFoundPage />;
  }

  const isPending = treatment.status === 'pending';
  const details = treatment.details;
  const overviewText = isPending ? treatment.summary : details?.overview;
  const relatedTreatments = getRelatedTreatments(treatment, 3);
  const headings = treatmentsCopy.detailPage.sectionHeadings;

  return (
    <div>
      {/* Treatment detail — mist */}
      <section className="bg-mist py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav
            aria-label={treatmentsCopy.detailPage.breadcrumbLabel}
            className="mb-6"
          >
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-ink/75">
              <li>
                <Link
                  to="/"
                  className="inline-flex min-h-[44px] items-center text-tide underline decoration-tide/40 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                >
                  {treatmentsCopy.detailPage.homeLabel}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  to="/treatments"
                  className="inline-flex min-h-[44px] items-center text-tide underline decoration-tide/40 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                >
                  {treatmentsCopy.detailPage.treatmentsLabel}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  to={`/treatments/${treatment.categorySlug}`}
                  className="inline-flex min-h-[44px] items-center text-tide underline decoration-tide/40 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                >
                  {treatment.category}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-ink">
                {treatment.name}
              </li>
            </ol>
          </nav>

          {/* Wide 21:9 category banner: H1 sits over seaglass-to-transparent gradient on desktop, below image on mobile */}
          <div className="relative mb-10">
            {categoryMeta && (
              <div className="relative aspect-[21/9] w-full overflow-hidden rounded-[28px] border border-ink/10 bg-seaglass/30">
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
                {/* Desktop bottom seaglass-to-transparent scrim for crisp WCAG AAA contrast under H1 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-seaglass via-seaglass/85 via-45% to-transparent md:block"
                />
                <IllustrativeBadge />
              </div>
            )}

            <div className="mt-6 md:pointer-events-auto md:absolute md:inset-x-0 md:bottom-12 md:mt-0 md:px-8">
              <div className="flex flex-wrap items-center gap-3">
                <h1
                  tabIndex={-1}
                  className="font-serif text-[clamp(2.25rem,4.5vw,3.5rem)] font-medium leading-[1.1] tracking-[-0.02em] text-ink"
                >
                  {treatment.name}
                </h1>
                {isPending && (
                  <span className="inline-flex items-center rounded-full border border-ink/40 bg-mist/90 px-3 py-0.5 text-[13px] font-medium text-ink">
                    {treatmentsCopy.directory.pendingTag}
                  </span>
                )}
              </div>
              <p className="mt-2 text-[16px] font-medium text-ink/85 md:text-ink">
                {treatment.category}
              </p>
            </div>
          </div>

          {/* Main layout: content column + desktop sticky side card */}
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            {/* Primary editorial content column */}
            <div className="lg:col-span-8">
              {/* Sections in exact clinical order, shown only when content exists */}
              <div className="space-y-10">
                {/* 1. Overview */}
                {overviewText && (
                  <section aria-labelledby="section-overview">
                    <h2
                      id="section-overview"
                      className="font-serif text-[26px] font-medium tracking-[-0.01em] text-ink sm:text-[28px]"
                    >
                      {headings.overview}
                    </h2>
                    <p className="mt-3 max-w-[62ch] text-[17px] leading-[1.6] text-ink/85 md:text-[18px]">
                      {overviewText}
                    </p>
                  </section>
                )}

                {isPending ? (
                  /* Calm pending review card — no additional text generated */
                  <div className="rounded-[16px] border border-ink/10 bg-pearl p-6">
                    <p className="max-w-[62ch] text-[17px] leading-[1.6] text-ink md:text-[18px]">
                      Full details for {treatment.name} are being reviewed by
                      our medical provider before we publish them. Ask about it
                      at your free consultation, or call{' '}
                      <TrackedLink
                        trackingType="phone"
                        phoneLine="guest_relations"
                        href={business.phones.guestRelationsHref}
                        className="font-semibold tabular-nums text-tide underline decoration-tide/45 underline-offset-4"
                      >
                        {business.phones.guestRelations}
                      </TrackedLink>
                      .
                    </p>
                  </div>
                ) : (
                  <>
                    {/* 2. What it's used for */}
                    {details?.usedFor && (
                      <section
                        aria-labelledby="section-used-for"
                        className="border-t border-ink/10 pt-8"
                      >
                        <h2
                          id="section-used-for"
                          className="font-serif text-[26px] font-medium tracking-[-0.01em] text-ink sm:text-[28px]"
                        >
                          {headings.usedFor}
                        </h2>
                        <p className="mt-3 max-w-[62ch] text-[17px] leading-[1.6] text-ink/85 md:text-[18px]">
                          {details.usedFor}
                        </p>
                      </section>
                    )}

                    {/* 3. Who may be a candidate */}
                    {details?.whoMayBeCandidate && (
                      <section
                        aria-labelledby="section-candidate"
                        className="border-t border-ink/10 pt-8"
                      >
                        <h2
                          id="section-candidate"
                          className="font-serif text-[26px] font-medium tracking-[-0.01em] text-ink sm:text-[28px]"
                        >
                          {headings.whoMayBeCandidate}
                        </h2>
                        <p className="mt-3 max-w-[62ch] text-[17px] leading-[1.6] text-ink/85 md:text-[18px]">
                          {details.whoMayBeCandidate}
                        </p>
                      </section>
                    )}

                    {/* 4. What to expect at your consultation and appointment */}
                    {details?.whatToExpect && (
                      <section
                        aria-labelledby="section-what-to-expect"
                        className="border-t border-ink/10 pt-8"
                      >
                        <h2
                          id="section-what-to-expect"
                          className="font-serif text-[26px] font-medium tracking-[-0.01em] text-ink sm:text-[28px]"
                        >
                          {headings.whatToExpect}
                        </h2>
                        <p className="mt-3 max-w-[62ch] text-[17px] leading-[1.6] text-ink/85 md:text-[18px]">
                          {details.whatToExpect}
                        </p>
                      </section>
                    )}

                    {/* 5. Possible side effects */}
                    {details?.possibleSideEffects && (
                      <section
                        aria-labelledby="section-side-effects"
                        className="border-t border-ink/10 pt-8"
                      >
                        <h2
                          id="section-side-effects"
                          className="font-serif text-[26px] font-medium tracking-[-0.01em] text-ink sm:text-[28px]"
                        >
                          {headings.possibleSideEffects}
                        </h2>
                        <p className="mt-3 max-w-[62ch] text-[17px] leading-[1.6] text-ink/85 md:text-[18px]">
                          {details.possibleSideEffects}
                        </p>
                      </section>
                    )}

                    {/* 6. Aftercare */}
                    {details?.aftercare && (
                      <section
                        aria-labelledby="section-aftercare"
                        className="border-t border-ink/10 pt-8"
                      >
                        <h2
                          id="section-aftercare"
                          className="font-serif text-[26px] font-medium tracking-[-0.01em] text-ink sm:text-[28px]"
                        >
                          {headings.aftercare}
                        </h2>
                        <p className="mt-3 max-w-[62ch] text-[17px] leading-[1.6] text-ink/85 md:text-[18px]">
                          {details.aftercare}
                        </p>
                      </section>
                    )}

                    {/* 7. FAQs */}
                    {details?.faqs && details.faqs.length > 0 && (
                      <section
                        aria-labelledby="section-faqs"
                        className="border-t border-ink/10 pt-8"
                      >
                        <h2
                          id="section-faqs"
                          className="font-serif text-[26px] font-medium tracking-[-0.01em] text-ink sm:text-[28px]"
                        >
                          {headings.faqs}
                        </h2>
                        <div className="mt-6">
                          <FaqAccordion items={details.faqs} />
                        </div>
                      </section>
                    )}

                    {/* 8. Disclaimer */}
                    {details?.disclaimer && (
                      <section
                        aria-labelledby="section-disclaimer"
                        className="border-t border-ink/10 pt-8"
                      >
                        <h2
                          id="section-disclaimer"
                          className="font-serif text-[22px] font-medium tracking-[-0.01em] text-ink"
                        >
                          {headings.disclaimer}
                        </h2>
                        <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-ink/75">
                          {details.disclaimer}
                        </p>
                      </section>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Desktop sticky consultation side card (mobile uses sticky bottom action bar) */}
            <aside className="hidden lg:sticky lg:top-28 lg:col-span-4 lg:block">
              <div className="rounded-[16px] border border-ink/10 bg-pearl p-6">
                <p className="font-serif text-[22px] font-medium leading-tight text-ink">
                  {treatment.name}
                </p>
                <p className="mt-2 text-[16px] text-tide">
                  {treatmentsCopy.detailPage.sideCardSubtext}
                </p>

                <div className="mt-6 space-y-3">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                    onClick={openBookingChooser}
                    className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-rose px-6 text-[16px] font-semibold text-pearl transition-colors duration-150 hover:bg-rose-hover"
                  >
                    {treatmentsCopy.detailPage.primaryCta}
                  </motion.button>

                  <TrackedLink
                    trackingType="phone"
                    phoneLine="guest_relations"
                    href={business.phones.guestRelationsHref}
                    className="inline-flex h-[52px] w-full items-center justify-center whitespace-nowrap rounded-full border border-tide px-6 text-[16px] font-semibold tabular-nums text-tide transition-colors duration-150 hover:bg-mist"
                  >
                    {treatmentsCopy.detailPage.phoneLabel}
                  </TrackedLink>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Related treatments (3 others from the same category) — pearl */}
      {relatedTreatments.length > 0 && (
        <section className="bg-pearl py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
              {treatmentsCopy.detailPage.relatedHeading}
            </h2>

            <div className="mt-8 grid items-stretch gap-6 md:grid-cols-3">
              {relatedTreatments.map((related) => (
                <article
                  key={related.slug}
                  className="flex h-full flex-col justify-between rounded-[16px] border border-ink/10 bg-mist p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-serif text-[22px] font-medium text-ink">
                        {related.name}
                      </h3>
                      {related.status === 'pending' && (
                        <span className="inline-flex items-center rounded-full border border-tide px-2.5 py-0.5 text-[12px] font-medium text-tide">
                          {treatmentsCopy.directory.pendingTag}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-ink/80">
                      {related.summary}
                    </p>
                  </div>

                  <div className="mt-6">
                    <Link
                      to={`/treatments/${related.categorySlug}/${related.slug}`}
                      className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                    >
                      {treatmentsCopy.directory.learnMoreLabel}
                    </Link>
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
