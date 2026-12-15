import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Search } from 'lucide-react';
import {
  business,
  getVagaroLinks,
  seo,
  treatmentCategories,
  treatments,
  treatmentsCopy,
  vagaroCopy,
  type TreatmentCategorySlug,
} from '../content/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { FinalCtaBand } from '../components/FinalCtaBand';
import { IllustrativeBadge } from '../components/IllustrativeBadge';
import { TrackedLink } from '../components/TrackedLink';
import { TreatmentExplorer } from '../components/TreatmentExplorer';
import { VagaroLink } from '../components/VagaroLink';

type CategoryFilter = 'all' | TreatmentCategorySlug;

export function TreatmentsPage() {
  useDocumentMeta({
    title: seo.routes.treatments.title,
    description: seo.routes.treatments.description,
  });

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const servicesLink = getVagaroLinks().find((link) => link.key === 'services');

  const trimmedQuery = query.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();

  const filteredTreatments = useMemo(() => {
    return treatments.filter((item) => {
      const matchesCategory =
        activeCategory === 'all' || item.categorySlug === activeCategory;
      if (!matchesCategory) return false;

      if (!normalizedQuery) return true;

      const haystack = [
        item.name,
        item.category,
        item.summary,
        ...item.areas,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [activeCategory, normalizedQuery]);

  const groupedCategories = useMemo(() => {
    return treatmentCategories
      .map((cat) => ({
        category: cat,
        items: filteredTreatments.filter(
          (item) => item.categorySlug === cat.slug
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [filteredTreatments]);

  const totalCount = filteredTreatments.length;
  const countLabel =
    totalCount === 1
      ? 'Showing 1 treatment'
      : `Showing ${totalCount} treatments`;

  return (
    <div>
      {/* Header & Treatment Explorer — mist */}
      <section className="bg-mist py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1
              tabIndex={-1}
              className="font-serif text-[clamp(2.5rem,4.5vw,3.75rem)] font-medium leading-[1.1] tracking-[-0.02em] text-ink"
            >
              {treatmentsCopy.directory.heading}
            </h1>
            <p className="mt-5 max-w-[62ch] text-[18px] leading-[1.6] text-ink/85 md:text-[20px]">
              {treatmentsCopy.directory.intro}
            </p>
          </div>

          <div className="mt-10">
            <TreatmentExplorer headingLevel={2} />
          </div>
        </div>
      </section>

      {/* Search, filter pills, and grouped treatment directory — pearl */}
      <section className="bg-pearl py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Controls */}
          <div className="space-y-6">
            <div className="max-w-md">
              <label
                htmlFor="treatment-search"
                className="block text-[15px] font-medium text-ink"
              >
                {treatmentsCopy.directory.searchLabel}
              </label>
              <div className="relative mt-2">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-tide"
                />
                <input
                  id="treatment-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={treatmentsCopy.directory.searchPlaceholder}
                  className="h-[52px] w-full rounded-full border border-ink/15 bg-mist pl-12 pr-5 text-[16px] text-ink placeholder:text-ink/70 transition-colors duration-150 hover:border-tide/50"
                />
              </div>
            </div>

            {/* Category filter pills */}
            <div
              role="group"
              aria-label="Filter treatments by category"
              className="flex flex-wrap gap-2.5"
            >
              <button
                type="button"
                aria-pressed={activeCategory === 'all'}
                onClick={() => setActiveCategory('all')}
                className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border px-5 text-[15px] font-medium transition-colors duration-150 ${
                  activeCategory === 'all'
                    ? 'border-tide bg-seaglass text-ink'
                    : 'border-ink/15 bg-mist text-ink hover:border-tide/60 hover:text-tide'
                }`}
              >
                {treatmentsCopy.directory.allFilterLabel}
              </button>

              {treatmentCategories.map((cat) => {
                const isSelected = activeCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveCategory(cat.slug)}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border px-5 text-[15px] font-medium transition-colors duration-150 ${
                      isSelected
                        ? 'border-tide bg-seaglass text-ink'
                        : 'border-ink/15 bg-mist text-ink hover:border-tide/60 hover:text-tide'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {/* Live result count */}
            <p
              role="status"
              aria-live="polite"
              className="text-[15px] font-medium tabular-nums text-tide"
            >
              {countLabel}
            </p>
          </div>

          {/* Results list or empty state */}
          <div className="mt-10">
            {groupedCategories.length === 0 ? (
              <div className="rounded-[16px] border border-ink/10 bg-mist p-6">
                <p className="max-w-[62ch] text-[17px] leading-[1.6] text-ink">
                  No treatments match &apos;{trimmedQuery}&apos;. Try another
                  word, or call{' '}
                  <TrackedLink
                    trackingType="phone"
                    phoneLine="guest_relations"
                    href={business.phones.guestRelationsHref}
                    className="font-semibold tabular-nums text-tide underline decoration-tide/45 underline-offset-4"
                  >
                    {business.phones.guestRelations}
                  </TrackedLink>{' '}
                  and we&apos;ll help.
                </p>
              </div>
            ) : (
              <LayoutGroup>
                <div className="space-y-16">
                  {groupedCategories.map(({ category, items }) => (
                    <div key={category.slug}>
                      {/* Category header card with 3:2 illustrative image & 1.04 pointer hover zoom */}
                      <div className="group grid overflow-hidden rounded-[16px] border border-ink/10 bg-mist md:grid-cols-12 md:items-center">
                        <div className="relative aspect-[3/2] w-full overflow-hidden border-b border-ink/10 bg-seaglass/25 md:col-span-4 md:border-b-0 md:border-r">
                          <img
                            src={category.image.src}
                            alt={category.image.alt}
                            width={category.image.width}
                            height={category.image.height}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="card-image-zoom h-full w-full object-cover"
                          />
                          <IllustrativeBadge />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 p-6 md:col-span-8">
                          <div>
                            <h2 className="font-serif text-[28px] font-medium tracking-[-0.01em] text-ink sm:text-[35px]">
                              {category.name}
                            </h2>
                            <p className="mt-1 text-[15px] tabular-nums text-tide">
                              {items.length}{' '}
                              {items.length === 1 ? 'treatment' : 'treatments'}
                            </p>
                          </div>
                          <Link
                            to={`/treatments/${category.slug}`}
                            className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                          >
                            See {category.name}
                          </Link>
                        </div>
                      </div>

                      <div className="mt-6 space-y-4">
                        <AnimatePresence mode="popLayout">
                          {items.map((item) => (
                            <motion.article
                              key={item.slug}
                              layout
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -8 }}
                              transition={{
                                duration: 0.22,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className="flex flex-col justify-between gap-4 rounded-[16px] border border-ink/10 bg-mist p-6 sm:flex-row sm:items-center sm:gap-8"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-3">
                                  <h3 className="font-serif text-[22px] font-medium text-ink">
                                    {item.name}
                                  </h3>
                                  {item.status === 'pending' && (
                                    <span className="inline-flex items-center rounded-full border border-tide px-3 py-0.5 text-[13px] font-medium text-tide">
                                      {treatmentsCopy.directory.pendingTag}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-2 max-w-[62ch] text-[16px] leading-[1.6] text-ink/80">
                                  {item.summary}
                                </p>
                              </div>

                              <div className="shrink-0">
                                <Link
                                  to={`/treatments/${item.categorySlug}/${item.slug}`}
                                  className="inline-flex min-h-[44px] items-center whitespace-nowrap text-[16px] font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                                >
                                  {treatmentsCopy.directory.learnMoreLabel}
                                </Link>
                              </div>
                            </motion.article>
                          ))}
                        </AnimatePresence>
                      </div>
                    </div>
                  ))}
                </div>
              </LayoutGroup>
            )}
          </div>

          {servicesLink && (
            <p className="mt-12 border-t border-ink/10 pt-8 text-[16px] text-ink/85">
              {vagaroCopy.treatmentsPrefix}
              <VagaroLink
                link={servicesLink}
                iconClassName="h-4 w-4 shrink-0"
                className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
              >
                <span>{vagaroCopy.treatmentsLinkLabel}</span>
              </VagaroLink>
            </p>
          )}
        </div>
      </section>

      <FinalCtaBand />
    </div>
  );
}
