import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, Search, X } from 'lucide-react';
import {
  business,
  seo,
  treatmentCategories,
  treatments,
  treatmentsCopy,
  type TreatmentCategorySlug,
} from '../content/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { IllustrativeImage } from '../components/IllustrativeImage';
import { TapButton, TapLink } from '../components/MotionPrimitives';
import { TrackedLink } from '../components/TrackedLink';
import { TreatmentExplorer } from '../components/TreatmentExplorer';

function getInitialOpenState(): Record<TreatmentCategorySlug, boolean> {
  const isDesktop =
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true;
  return {
    'injectables-and-fillers': true,
    'face-and-body': isDesktop,
    'health-and-wellness': isDesktop,
  };
}

export function TreatmentsPage() {
  useDocumentMeta(seo.treatments.title, seo.treatments.description);
  const prefersReducedMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState('');
  const [openCategories, setOpenCategories] =
    useState<Record<TreatmentCategorySlug, boolean>>(getInitialOpenState);

  const trimmedQuery = searchQuery.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();

  const groupedCategories = useMemo(() => {
    return treatmentCategories.map((category) => {
      const items = treatments.filter((item) => {
        if (item.categorySlug !== category.slug) return false;
        if (!normalizedQuery) return true;
        return (
          item.name.toLowerCase().includes(normalizedQuery) ||
          item.summary.toLowerCase().includes(normalizedQuery) ||
          item.category.toLowerCase().includes(normalizedQuery) ||
          item.areas.some((area) => area.toLowerCase().includes(normalizedQuery))
        );
      });
      return { category, items };
    });
  }, [normalizedQuery]);

  const totalMatches = groupedCategories.reduce(
    (sum, group) => sum + group.items.length,
    0
  );

  const toggleCategory = (slug: TreatmentCategorySlug) => {
    setOpenCategories((prev) => ({
      ...prev,
      [slug]: !prev[slug],
    }));
  };

  return (
    <div>
      {/* Header band */}
      <section className="border-b border-linen bg-stone py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="prose-measure space-y-4">
            <h1 tabIndex={-1}>Treatments</h1>
            <p className="text-[17px] leading-[1.7] text-charcoal">
              {treatmentsCopy.intro}
            </p>
          </div>
        </div>
      </section>

      {/* Treatment Explorer + Search band */}
      <section className="border-b border-linen bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <TreatmentExplorer />

          {/* Search box + aria-live count */}
          <div className="mt-12 border-t border-linen pt-10">
            <div className="max-w-xl">
              <label
                htmlFor="treatment-search"
                className="block font-serif text-[15px] tracking-[0.06em] uppercase text-forest"
              >
                Search treatments
              </label>
              <div className="relative mt-2.5">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest"
                  aria-hidden="true"
                />
                <input
                  id="treatment-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by treatment name or area..."
                  className="block min-h-[48px] w-full rounded-[2px] border border-linen bg-stone/40 pl-10 pr-12 text-[16px] text-charcoal placeholder:text-charcoal/60"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center text-forest hover:text-charcoal"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <p
                aria-live="polite"
                aria-atomic="true"
                className="mt-2.5 font-sans text-[14px] text-forest"
              >
                Showing {totalMatches}{' '}
                {totalMatches === 1 ? 'treatment' : 'treatments'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Collapsible category bars */}
      <section className="bg-stone py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {totalMatches === 0 ? (
            <div className="mx-auto max-w-2xl rounded-[2px] border border-linen bg-white p-8 text-center sm:p-12">
              <p className="text-[17px] leading-[1.7] text-charcoal">
                No treatments match &lsquo;{trimmedQuery}&rsquo;. Try another
                word, or call{' '}
                <TrackedLink
                  href={business.phones.guestRelationsHref}
                  location="treatments_empty_search"
                  line="guest_relations"
                  className="font-semibold tabular-nums text-forest underline underline-offset-4"
                >
                  {business.phones.guestRelations}
                </TrackedLink>{' '}
                and we&apos;ll help.
              </p>
              <div className="mt-6">
                <TapButton
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="btn-secondary"
                >
                  Clear search
                </TapButton>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {groupedCategories.map(({ category, items }) => {
                if (normalizedQuery && items.length === 0) {
                  return null;
                }

                const isExpanded = normalizedQuery
                  ? true
                  : openCategories[category.slug];
                const panelId = `treatments-cat-${category.slug}`;

                return (
                  <div
                    key={category.slug}
                    className="rounded-[2px] border border-linen bg-white"
                  >
                    <h2>
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        onClick={() => toggleCategory(category.slug)}
                        className="flex min-h-[88px] w-full cursor-pointer flex-col gap-4 bg-white p-4 text-left transition-colors duration-150 hover:bg-stone/50 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4"
                      >
                        <span className="flex items-center gap-4">
                          <span className="relative block h-16 w-24 shrink-0 overflow-hidden border border-linen bg-stone sm:h-20 sm:w-32">
                            <img
                              src={category.image.src}
                              alt={category.image.alt}
                              width={category.image.width}
                              height={category.image.height}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-1 left-1 rounded-full bg-stone/92 px-1.5 py-0.5 font-sans text-[9px] leading-none text-forest"
                            >
                              Illustrative image
                            </span>
                          </span>
                          <span className="font-serif text-[16px] font-normal tracking-[0.06em] uppercase text-forest sm:text-[18px]">
                            {category.name}
                          </span>
                        </span>
                        <span className="inline-flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                          <span className="font-sans text-[14px] tabular-nums text-forest">
                            {items.length}{' '}
                            {items.length === 1 ? 'treatment' : 'treatments'}
                          </span>
                          <motion.span
                            animate={{ rotate: isExpanded ? 180 : 0 }}
                            transition={{
                              duration: prefersReducedMotion ? 0 : 0.25,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="inline-flex text-forest"
                            aria-hidden="true"
                          >
                            <ChevronDown className="h-5 w-5" />
                          </motion.span>
                        </span>
                      </button>
                    </h2>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          key="category-panel"
                          id={panelId}
                          initial={
                            prefersReducedMotion
                              ? false
                              : { height: 0, opacity: 0 }
                          }
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={
                            prefersReducedMotion
                              ? undefined
                              : { height: 0, opacity: 0 }
                          }
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.3,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-linen bg-stone/35 p-6 sm:p-8">
                            <IllustrativeImage
                              src={category.image.src}
                              alt={category.image.alt}
                              width={category.image.width}
                              height={category.image.height}
                              className="mb-6 aspect-[21/9] max-h-[240px] w-full border border-linen"
                            />
                            <div className="grid gap-6 md:grid-cols-2">
                              {items.map((item) => (
                                <motion.article
                                  key={item.slug}
                                  layout={!prefersReducedMotion}
                                  transition={{
                                    duration: prefersReducedMotion ? 0 : 0.22,
                                    ease: [0.22, 1, 0.36, 1],
                                  }}
                                  className="card-interactive flex flex-col justify-between rounded-[2px] border border-linen bg-white p-6"
                                >
                                  <div>
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                      <h3 className="font-serif text-[22px] font-normal leading-snug text-forest">
                                        {item.name}
                                      </h3>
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
                                </motion.article>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
