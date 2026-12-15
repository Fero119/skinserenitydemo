import {
  lazy,
  Suspense,
  useCallback,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import {
  business,
  footerCopy,
  getTreatmentsByCategory,
  homeCopy,
  navigation,
  provider,
  reviews,
  seo,
  treatmentCategories,
  vip,
  type TreatmentCategoryMeta,
} from '../content/site';
import { useBooking } from '../context/BookingContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getOpenStatus, getWeeklyHourRows } from '../utils/hours';
import { ClinicPhotoPlaceholder } from '../components/ClinicPhotoPlaceholder';
import { ExternalLink } from '../components/ExternalLink';
import { FaqAccordion } from '../components/FaqAccordion';
import { IllustrativeImage } from '../components/IllustrativeImage';
import {
  CenteredSectionRule,
  ParallaxStoneStrip,
  TapButton,
  TapLink,
} from '../components/MotionPrimitives';
import { NewsletterSignup } from '../components/NewsletterSignup';
import { TrackedLink } from '../components/TrackedLink';
import { TreatmentExplorer } from '../components/TreatmentExplorer';
import { useSerenityDropCapability } from '../three/capability';
import type { CategoryCardId } from '../three/SerenityDropScene';

const SerenityDropScene = lazy(() => import('../three/SerenityDropScene'));

export function HomePage() {
  useDocumentMeta(seo.home.title, seo.home.description);
  const { openBookingChooser } = useBooking();
  const dropCapability = useSerenityDropCapability();
  const is3DActive = dropCapability.enabled;

  const [hoveredCategoryId, setHoveredCategoryId] =
    useState<CategoryCardId | null>(null);
  const [finalRippleActive, setFinalRippleActive] = useState(false);

  // Section refs for scroll-driven 3D story ("The Serenity Drop")
  const heroRef = useRef<HTMLElement | null>(null);
  const explorerRef = useRef<HTMLElement | null>(null);
  const categoriesRef = useRef<HTMLElement | null>(null);
  const providerRef = useRef<HTMLElement | null>(null);
  const howRef = useRef<HTMLElement | null>(null);
  const reviewsRef = useRef<HTMLElement | null>(null);
  const vipRef = useRef<HTMLElement | null>(null);
  const faqRef = useRef<HTMLElement | null>(null);
  const locationRef = useRef<HTMLElement | null>(null);
  const finalCtaRef = useRef<HTMLElement | null>(null);
  const newsletterRef = useRef<HTMLElement | null>(null);

  // Category card refs for 3D floating drops
  const catInjectablesRef = useRef<HTMLElement | null>(null);
  const catFaceBodyRef = useRef<HTMLElement | null>(null);
  const catWellnessRef = useRef<HTMLElement | null>(null);

  const categoryRefs: Record<
    TreatmentCategoryMeta['id'],
    RefObject<HTMLElement | null>
  > = useMemo(
    () => ({
      'cat-injectables': catInjectablesRef,
      'cat-face-body': catFaceBodyRef,
      'cat-wellness': catWellnessRef,
    }),
    []
  );

  const serenitySectionRefs = useMemo(
    () => ({
      hero: heroRef,
      explorer: explorerRef,
      categories: categoriesRef,
      provider: providerRef,
      vip: vipRef,
      finalCta: finalCtaRef,
      catCards: categoryRefs,
    }),
    [categoryRefs]
  );

  const handleFinalRippleTrigger = useCallback((active: boolean) => {
    setFinalRippleActive(active);
  }, []);

  const aestheticStatus = getOpenStatus(business.hours.aesthetic);
  const medicalStatus = getOpenStatus(business.hours.medical);
  const aestheticWeeklyRows = getWeeklyHourRows(business.hours.aesthetic);
  const medicalWeeklyRows = getWeeklyHourRows(business.hours.medical);

  return (
    <div className="relative">
      {/* Fixed 3D background layer (lazy-loaded so text renders first; unmounts when leaving Home) */}
      {is3DActive && (
        <Suspense fallback={null}>
          <SerenityDropScene
            sectionRefs={serenitySectionRefs}
            hoveredCategoryId={hoveredCategoryId}
            isMobile={dropCapability.isMobile}
            isSoftwareGl={dropCapability.isSoftwareGl}
            onFinalRippleTrigger={handleFinalRippleTrigger}
          />
        </Suspense>
      )}

      {/* 1. HERO (88vh desktop, auto mobile; transparent-ready when 3D runs) */}
      <section
        id="hero"
        ref={heroRef}
        className={`relative z-10 flex items-center py-14 lg:min-h-[88vh] lg:py-20 ${
          is3DActive
            ? 'bg-gradient-to-b from-stone/45 to-linen/45'
            : 'bg-gradient-to-b from-stone to-linen'
        }`}
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-[55fr_45fr] lg:gap-16">
            {/* Left column (55%): soft translucent backdrop when 3D runs so contrast stays WCAG AA */}
            <div
              className={`space-y-6 ${
                is3DActive
                  ? 'mt-44 rounded-[2px] bg-stone/92 p-6 sm:p-8 lg:mt-0 lg:p-9'
                  : ''
              }`}
            >
              <h1 tabIndex={-1} className="hero-enter-h1 max-w-[17ch]">
                {homeCopy.hero.heading}
              </h1>

              <p className="hero-enter-sub prose-measure text-[17px] leading-[1.7] text-charcoal sm:text-[18px]">
                {homeCopy.hero.subheadline}
              </p>

              <div className="hero-enter-cta flex flex-col items-start gap-3 pt-2">
                <TapButton
                  type="button"
                  onClick={() => openBookingChooser()}
                  className="btn-primary"
                >
                  {navigation.ctaLabel}
                </TapButton>
                <TrackedLink
                  href={business.phones.guestRelationsHref}
                  location="home_hero"
                  line="guest_relations"
                  className="inline-flex min-h-[44px] items-center font-sans text-[15px] font-semibold tabular-nums text-forest underline decoration-forest/50 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                >
                  Call {business.phones.guestRelations}
                </TrackedLink>
              </div>

              <p className="hero-enter-cta pt-2 font-sans text-[14px] text-forest">
                {homeCopy.hero.trustLine}
              </p>
            </div>

            {/* Right column (45%): empty visual area for 3D drop when active; hero-room.webp fallback otherwise */}
            <div className="mx-auto w-full max-w-[480px] lg:ml-auto lg:mr-0 lg:max-w-none">
              {is3DActive ? (
                <div
                  aria-hidden="true"
                  className="hidden aspect-[4/5] w-full lg:block"
                />
              ) : (
                <IllustrativeImage
                  src={homeCopy.hero.image.src}
                  alt={homeCopy.hero.image.alt}
                  width={homeCopy.hero.image.width}
                  height={homeCopy.hero.image.height}
                  eager
                  className="aspect-[4/5] w-full border border-linen"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Slim linen live-hours bar directly under hero (solid, scrolls over drop) */}
      <div
        role="status"
        className="relative z-10 border-y border-forest/15 bg-linen px-4 py-3.5 text-center sm:px-6"
      >
        <p className="mx-auto max-w-5xl font-sans text-[14px] text-forest sm:text-[15px]">
          Aesthetic office: {aestheticStatus} · Medical practice: {medicalStatus}
        </p>
      </div>

      {/* 2. FIND TREATMENTS BY AREA (transparent-ready when 3D runs) */}
      <section
        id="explorer"
        ref={explorerRef}
        className={`relative z-10 border-b border-linen py-20 lg:py-28 ${
          is3DActive ? 'bg-white/25' : 'bg-white'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-[40fr_60fr] lg:gap-16">
            <div
              className={`space-y-5 ${
                is3DActive
                  ? 'mt-40 rounded-[2px] bg-white/92 p-6 sm:p-8 lg:mt-0'
                  : ''
              }`}
            >
              <h2>{homeCopy.explorer.heading}</h2>
              <p className="prose-measure text-[16px] leading-[1.7] text-charcoal/90">
                {homeCopy.explorer.body}
              </p>
              <div className="pt-2">
                <TapLink to="/treatments" className="btn-secondary">
                  {homeCopy.explorer.ctaLabel}
                </TapLink>
              </div>
            </div>

            <div
              className={
                is3DActive ? 'rounded-[2px] bg-white/90 p-5 sm:p-7' : ''
              }
            >
              <TreatmentExplorer />
            </div>
          </div>
        </div>
      </section>

      {/* 3. CATEGORIES (transparent-ready when 3D runs; small drops float above cards on desktop) */}
      <section
        id="categories"
        ref={categoriesRef}
        className={`relative z-10 border-b border-linen py-20 lg:py-28 ${
          is3DActive ? 'bg-stone/30' : 'bg-stone'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={`mx-auto max-w-2xl text-center ${
              is3DActive ? 'rounded-[2px] bg-stone/86 px-6 py-4' : ''
            }`}
          >
            <h2>{homeCopy.categories.heading}</h2>
            <CenteredSectionRule />
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {treatmentCategories.map((category) => {
              const items = getTreatmentsByCategory(category.slug);
              const examples = items
                .slice(0, 3)
                .map((item) => item.name)
                .join(', ');

              return (
                <article
                  key={category.id}
                  id={category.id}
                  ref={categoryRefs[category.id]}
                  onMouseEnter={() => setHoveredCategoryId(category.id)}
                  onMouseLeave={() =>
                    setHoveredCategoryId((prev) =>
                      prev === category.id ? null : prev
                    )
                  }
                  className="card-interactive flex flex-col rounded-[2px] border border-linen bg-white"
                >
                  <IllustrativeImage
                    src={category.image.src}
                    alt={category.image.alt}
                    width={category.image.width}
                    height={category.image.height}
                    className="aspect-[3/2] w-full border-b border-linen"
                    imgClassName="card-zoom-img h-full w-full object-cover"
                  />

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                    <div>
                      <h3 className="font-serif text-[24px] font-normal text-forest">
                        {category.name}
                      </h3>
                      <p className="mt-1.5 font-sans text-[14px] tabular-nums text-forest">
                        {items.length} treatments
                      </p>
                      <p className="mt-4 text-[15px] leading-[1.7] text-charcoal/85">
                        {examples}
                      </p>
                    </div>

                    <div className="mt-7">
                      <TapLink
                        to={`/treatments/${category.slug}`}
                        className="btn-secondary w-full sm:w-auto"
                      >
                        {homeCopy.categories.ctaLabel}
                      </TapLink>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. PROVIDER (transparent-ready when 3D runs; drop merges with thin forest ring on left) */}
      <section
        id="provider"
        ref={providerRef}
        className={`relative z-10 border-b border-linen py-20 lg:py-28 ${
          is3DActive ? 'bg-white/25' : 'bg-white'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            <div
              className={`lg:col-span-5 ${
                is3DActive ? 'mt-40 lg:mt-0' : ''
              }`}
            >
              <div
                className={
                  is3DActive ? 'rounded-[2px] bg-white/92 p-5 sm:p-6' : ''
                }
              >
                <h2>{homeCopy.provider.heading}</h2>
              </div>
              {/* Open visual area below heading on desktop for the merged drop + forest torus ring */}
              {is3DActive && (
                <div aria-hidden="true" className="hidden h-72 lg:block" />
              )}
            </div>

            <div
              className={`space-y-6 lg:col-span-7 ${
                is3DActive ? 'rounded-[2px] bg-white/90 p-6 sm:p-8' : ''
              }`}
            >
              <p className="prose-measure text-[17px] leading-[1.7] text-charcoal">
                {homeCopy.provider.body}
              </p>

              <ul className="space-y-2 border-t border-linen pt-5 text-[15px] text-charcoal/90">
                {provider.credentials.map((credential) => (
                  <li key={credential}>{credential}</li>
                ))}
              </ul>

              <ClinicPhotoPlaceholder
                ariaLabel={homeCopy.provider.portraitPlaceholder}
                subtitle={homeCopy.provider.portraitPlaceholder}
                className="aspect-[4/3] max-w-sm"
              />

              <div>
                <Link
                  to="/about"
                  className="inline-flex min-h-[44px] items-center font-serif text-[15px] tracking-[0.06em] uppercase text-forest underline decoration-forest/50 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                >
                  {homeCopy.provider.linkLabel}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Decorative full-width stone texture strip (360px tall; desktop-only subtle parallax) */}
      <ParallaxStoneStrip
        src="/images/texture-stone.webp"
        width={1600}
        height={900}
      />

      {/* 5. HOW IT WORKS (solid stone band; scrolls over drop) */}
      <section
        id="how"
        ref={howRef}
        className="relative z-10 border-b border-linen bg-stone py-20 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2>{homeCopy.howItWorks.heading}</h2>
            <CenteredSectionRule />
          </div>

          <ol className="mt-14 grid gap-10 md:grid-cols-3 lg:gap-14">
            {homeCopy.howItWorks.steps.map((step) => (
              <li key={step.number} className="space-y-3">
                <p
                  aria-hidden="true"
                  className="font-serif text-[48px] font-normal leading-none text-forest/75"
                >
                  {step.number}
                </p>
                <h3>{step.title}</h3>
                <p className="text-[16px] leading-[1.7] text-charcoal/90">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-12 text-center">
            <TapButton
              type="button"
              onClick={() => openBookingChooser()}
              className="btn-primary"
            >
              {navigation.ctaLabel}
            </TapButton>
          </div>
        </div>
      </section>

      {/* 6. REVIEWS (solid white band; scrolls over drop) */}
      <section
        id="reviews"
        ref={reviewsRef}
        className="relative z-10 border-b border-linen bg-white py-20 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2>{homeCopy.reviews.heading}</h2>
            <CenteredSectionRule />
          </div>

          {reviews.length === 0 ? (
            <div className="mx-auto mt-12 max-w-2xl text-center">
              <div className="rounded-[2px] border border-dashed border-linen bg-white p-8 sm:p-12">
                <p className="text-[16px] leading-[1.7] text-charcoal/85">
                  {homeCopy.reviews.emptyPlaceholder}
                </p>
              </div>
              <p className="mt-4 text-[14px] text-charcoal/80">
                {homeCopy.reviews.disclaimer}
              </p>
            </div>
          ) : (
            <div className="mt-12 space-y-6">
              <div className="grid gap-8 md:grid-cols-3">
                {reviews.map((review) => (
                  <blockquote
                    key={`${review.name}-${review.quote.slice(0, 24)}`}
                    className="flex flex-col justify-between rounded-[2px] border border-linen bg-white p-6"
                  >
                    <p className="text-[16px] leading-[1.7] text-charcoal">
                      “{review.quote}”
                    </p>
                    <footer className="mt-5 text-[14px] text-forest">
                      <span>{review.name}</span>
                      {' · '}
                      <ExternalLink
                        href={review.url}
                        className="inline-flex items-center gap-1 underline underline-offset-4"
                      >
                        {review.source}
                      </ExternalLink>
                    </footer>
                  </blockquote>
                ))}
              </div>
              <p className="text-center text-[14px] text-charcoal/80">
                {homeCopy.reviews.disclaimer}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 7. VIP TEASER (transparent-ready when 3D runs; drop pulses 3x once at 50% in view) */}
      <section
        id="vip"
        ref={vipRef}
        className={`relative z-10 border-b border-linen py-20 lg:py-28 ${
          is3DActive ? 'bg-linen/30' : 'bg-linen'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div
            className={`mx-auto max-w-3xl ${
              is3DActive ? 'rounded-[2px] bg-linen/88 px-6 py-4' : ''
            }`}
          >
            <h2 className="mx-auto max-w-[26ch]">{homeCopy.vip.heading}</h2>
            <CenteredSectionRule />
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {vip.tiers.map((tier) => (
              <div
                key={tier.id}
                className="card-interactive rounded-[2px] border border-forest/20 bg-white px-6 py-8"
              >
                <h3 className="font-serif text-[26px] font-normal text-forest">
                  {tier.name}
                </h3>
                <p className="mt-3 font-serif text-[34px] font-normal tabular-nums text-charcoal">
                  ${tier.monthlyPrice}
                  <span className="text-[17px] text-charcoal/75">/month</span>
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <TapLink
              to="/vip-program"
              className={`btn-secondary ${is3DActive ? 'bg-linen/90' : ''}`}
            >
              {homeCopy.vip.ctaLabel}
            </TapLink>
          </div>
        </div>
      </section>

      {/* 8. FAQ (solid white band; scrolls over drop) */}
      <section
        id="faq"
        ref={faqRef}
        className="relative z-10 border-b border-linen bg-white py-20 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <h2>{homeCopy.faq.heading}</h2>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={homeCopy.faq.items} />
            </div>
          </div>
        </div>
      </section>

      {/* 9. LOCATION (solid stone band; scrolls over drop) */}
      <section
        id="location"
        ref={locationRef}
        className="relative z-10 border-b border-linen bg-stone py-20 lg:py-28"
      >
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="inline-flex items-center justify-center gap-3">
            <MapPin
              className="h-7 w-7 shrink-0 text-forest"
              aria-hidden="true"
            />
            <span>{homeCopy.location.heading}</span>
          </h2>
          <CenteredSectionRule />

          <p className="mt-4 font-sans text-[17px] text-charcoal">
            {business.address}
          </p>

          <div className="mt-12 grid gap-8 text-left md:grid-cols-2">
            {/* Aesthetic office weekly hours */}
            <div className="rounded-[2px] border border-linen bg-white p-6 sm:p-8">
              <div className="border-b border-linen pb-4">
                <h3>{footerCopy.aestheticHoursLabel}</h3>
                <p className="mt-1.5 font-sans text-[14px] font-semibold text-forest">
                  {aestheticStatus}
                </p>
              </div>
              <dl className="mt-4 divide-y divide-linen text-[15px]">
                {aestheticWeeklyRows.map((row) => (
                  <div
                    key={row.dayKey}
                    className={`flex items-baseline justify-between gap-4 px-2.5 py-2.5 ${
                      row.isToday
                        ? 'bg-stone font-semibold text-forest'
                        : 'text-charcoal/85'
                    }`}
                  >
                    <dt>
                      {row.label}
                      {row.isToday && (
                        <span className="ml-2 font-sans text-[12px] font-semibold uppercase tracking-[0.04em] text-forest">
                          Today
                        </span>
                      )}
                    </dt>
                    <dd className="tabular-nums text-right">
                      {row.hoursLabel}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Medical practice weekly hours */}
            <div className="rounded-[2px] border border-linen bg-white p-6 sm:p-8">
              <div className="border-b border-linen pb-4">
                <h3>{footerCopy.medicalHoursLabel}</h3>
                <p className="mt-1.5 font-sans text-[14px] font-semibold text-forest">
                  {medicalStatus}
                </p>
              </div>
              <dl className="mt-4 divide-y divide-linen text-[15px]">
                {medicalWeeklyRows.map((row) => (
                  <div
                    key={row.dayKey}
                    className={`flex items-baseline justify-between gap-4 px-2.5 py-2.5 ${
                      row.isToday
                        ? 'bg-stone font-semibold text-forest'
                        : 'text-charcoal/85'
                    }`}
                  >
                    <dt>
                      {row.label}
                      {row.isToday && (
                        <span className="ml-2 font-sans text-[12px] font-semibold uppercase tracking-[0.04em] text-forest">
                          Today
                        </span>
                      )}
                    </dt>
                    <dd className="tabular-nums text-right">
                      {row.hoursLabel}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-10">
            <TrackedLink
              href={business.mapsUrl}
              location="home_location"
              showExternalIcon
              srOnlyNewTabNotice
              className="btn-secondary"
            >
              <span>{homeCopy.location.directionsLabel}</span>
            </TrackedLink>
          </div>
        </div>
      </section>

      {/* 10. FINAL CTA (forest band with CSS ripple continuation or still SVG ripple on reduced motion) */}
      <section
        id="final-cta"
        ref={finalCtaRef}
        className={`dark-surface relative z-10 overflow-hidden py-24 text-stone lg:py-32 ${
          is3DActive ? 'bg-forest/88' : 'bg-forest'
        }`}
      >
        {/* Still concentric sage SVG ripple when prefers-reduced-motion is active */}
        {dropCapability.prefersReducedMotion && (
          <svg
            aria-hidden="true"
            viewBox="0 0 600 320"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
            preserveAspectRatio="xMidYMid slice"
          >
            <circle
              cx="300"
              cy="160"
              r="72"
              fill="none"
              stroke="#A4B7AB"
              strokeWidth="1.2"
            />
            <circle
              cx="300"
              cy="160"
              r="138"
              fill="none"
              stroke="#A4B7AB"
              strokeWidth="1"
              opacity="0.7"
            />
            <circle
              cx="300"
              cy="160"
              r="210"
              fill="none"
              stroke="#A4B7AB"
              strokeWidth="0.9"
              opacity="0.45"
            />
          </svg>
        )}

        {/* Soft CSS ripple across the band behind the H2 continued from the 3D drop impact */}
        {is3DActive && finalRippleActive && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <span
              className="serenity-cta-ring"
              style={{ animationDelay: '0ms' }}
            />
            <span
              className="serenity-cta-ring"
              style={{ animationDelay: '250ms' }}
            />
            <span
              className="serenity-cta-ring"
              style={{ animationDelay: '500ms' }}
            />
          </div>
        )}

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
          <div
            className={
              is3DActive ? 'rounded-[2px] bg-forest/92 px-6 py-4' : ''
            }
          >
            <h2 className="text-stone">{homeCopy.finalCta.heading}</h2>
            <CenteredSectionRule tone="sage" />
          </div>
          <div className="mt-9 flex flex-col items-center gap-4">
            <TapButton
              type="button"
              onClick={() => openBookingChooser()}
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-[2px] bg-sage px-[28px] font-serif text-[15px] font-normal tracking-[0.06em] uppercase text-charcoal transition-colors duration-200 hover:bg-stone hover:text-charcoal"
            >
              {navigation.ctaLabel}
            </TapButton>
            <TrackedLink
              href={business.phones.guestRelationsHref}
              location="home_final_cta"
              line="guest_relations"
              className="inline-flex min-h-[44px] items-center font-sans text-[15px] font-semibold tabular-nums text-stone underline decoration-stone/70 underline-offset-4 transition-colors duration-150 hover:text-white"
            >
              Call {business.phones.guestRelations}
            </TrackedLink>
          </div>
        </div>
      </section>

      {/* 11. NEWSLETTER (solid stone strip; scrolls over drop) */}
      <div className="relative z-10 bg-stone">
        <NewsletterSignup sectionRef={newsletterRef} />
      </div>
    </div>
  );
}
