import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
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
import { TrackedLink } from '../components/TrackedLink';
import { TreatmentExplorer } from '../components/TreatmentExplorer';
import { useSerenityDropCapability } from '../three/capability';
import type { CategoryCardId } from '../three/SerenityDropScene';

const SerenityDropScene = lazy(() => import('../three/SerenityDropScene'));

const CATEGORY_TOP_BORDER_CLASS: Record<CategoryCardId, string> = {
  'cat-injectables': 'border-t-[3px] border-t-[#C9D6CE]',
  'cat-face-body': 'border-t-[3px] border-t-[#A4B7AB]',
  'cat-wellness': 'border-t-[3px] border-t-[#7F9C8E]',
};

export function HomePage() {
  useDocumentMeta(seo.home.title, seo.home.description);
  const { openBookingChooser } = useBooking();
  const dropCapability = useSerenityDropCapability();
  const is3DActive = dropCapability.enabled;

  const [idleReady, setIdleReady] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [hoveredCategoryId, setHoveredCategoryId] =
    useState<CategoryCardId | null>(null);
  const [, setFinalRippleActive] = useState(false);

  // Load the 3D chunk only after the page is idle (1.5s timeout) and only on Home
  useEffect(() => {
    if (!is3DActive) {
      setIdleReady(false);
      setSceneReady(false);
      return;
    }

    let cancelled = false;
    const onIdle = () => {
      if (!cancelled) {
        setIdleReady(true);
      }
    };

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(onIdle, { timeout: 1500 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(idleId);
      };
    }

    const timerId = window.setTimeout(onIdle, 1500);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [is3DActive]);

  // Preload hero-room.webp ONLY when 3D will not run (reduced motion, no WebGL, low memory)
  useEffect(() => {
    if (is3DActive || typeof document === 'undefined') {
      return;
    }

    const existing = document.head.querySelector<HTMLLinkElement>(
      'link[rel="preload"][href="/images/hero-room.webp"]'
    );
    if (existing) {
      return;
    }

    const preloadLink = document.createElement('link');
    preloadLink.rel = 'preload';
    preloadLink.as = 'image';
    preloadLink.href = '/images/hero-room.webp';
    document.head.appendChild(preloadLink);

    return () => {
      preloadLink.remove();
    };
  }, [is3DActive]);

  const useCanvasBackdrop = is3DActive && sceneReady;

  // Section refs for scroll-driven 3D story ("The Serenity Drop")
  const heroRef = useRef<HTMLElement | null>(null);
  const heroH1Ref = useRef<HTMLHeadingElement | null>(null);
  const heroTextColRef = useRef<HTMLDivElement | null>(null);
  const heroRightColRef = useRef<HTMLDivElement | null>(null);
  const heroMobileStageRef = useRef<HTMLDivElement | null>(null);

  const explorerRef = useRef<HTMLElement | null>(null);
  const explorerCopyRef = useRef<HTMLDivElement | null>(null);
  const explorerPanelRef = useRef<HTMLDivElement | null>(null);
  const explorerMobileStageRef = useRef<HTMLDivElement | null>(null);

  const categoriesRef = useRef<HTMLElement | null>(null);
  const categoriesHeaderRef = useRef<HTMLDivElement | null>(null);
  const categoriesMobileStageRef = useRef<HTMLDivElement | null>(null);

  const providerRef = useRef<HTMLElement | null>(null);
  const providerStageRef = useRef<HTMLDivElement | null>(null);
  const providerTextColRef = useRef<HTMLDivElement | null>(null);
  const providerMobileStageRef = useRef<HTMLDivElement | null>(null);

  const howRef = useRef<HTMLElement | null>(null);
  const reviewsRef = useRef<HTMLElement | null>(null);

  const vipRef = useRef<HTMLElement | null>(null);
  const vipHeaderRef = useRef<HTMLDivElement | null>(null);
  const vipCardsRef = useRef<HTMLDivElement | null>(null);
  const vipDesktopStageRef = useRef<HTMLDivElement | null>(null);
  const vipMobileStageRef = useRef<HTMLDivElement | null>(null);

  const faqRef = useRef<HTMLElement | null>(null);
  const locationRef = useRef<HTMLElement | null>(null);

  const finalCtaRef = useRef<HTMLElement | null>(null);
  const finalStageRef = useRef<HTMLDivElement | null>(null);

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
      heroH1: heroH1Ref,
      heroTextCol: heroTextColRef,
      heroRightCol: heroRightColRef,
      heroMobileStage: heroMobileStageRef,

      explorer: explorerRef,
      explorerCopy: explorerCopyRef,
      explorerPanel: explorerPanelRef,
      explorerMobileStage: explorerMobileStageRef,

      categories: categoriesRef,
      categoriesHeader: categoriesHeaderRef,
      categoriesMobileStage: categoriesMobileStageRef,
      catCards: categoryRefs,

      provider: providerRef,
      providerStage: providerStageRef,
      providerTextCol: providerTextColRef,
      providerMobileStage: providerMobileStageRef,

      vip: vipRef,
      vipHeader: vipHeaderRef,
      vipCards: vipCardsRef,
      vipDesktopStage: vipDesktopStageRef,
      vipMobileStage: vipMobileStageRef,

      finalCta: finalCtaRef,
      finalStage: finalStageRef,
    }),
    [categoryRefs]
  );

  const handleFinalRippleTrigger = useCallback((active: boolean) => {
    setFinalRippleActive(active);
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const aestheticStatus = getOpenStatus(business.hours.aesthetic);
  const medicalStatus = getOpenStatus(business.hours.medical);
  const aestheticWeeklyRows = getWeeklyHourRows(business.hours.aesthetic);
  const medicalWeeklyRows = getWeeklyHourRows(business.hours.medical);

  return (
    <div className="relative">
      {/* Fixed 3D background layer (idle-loaded via requestIdleCallback so text paints first; unmounts when leaving Home) */}
      {is3DActive && idleReady && (
        <Suspense fallback={null}>
          <SerenityDropScene
            sectionRefs={serenitySectionRefs}
            hoveredCategoryId={hoveredCategoryId}
            isMobile={dropCapability.isMobile}
            isSoftwareGl={dropCapability.isSoftwareGl}
            onFinalRippleTrigger={handleFinalRippleTrigger}
            onReady={handleSceneReady}
          />
        </Suspense>
      )}

      {/* 1. HERO (88vh desktop, auto mobile; transparent when 3D backdrop is live) */}
      <section
        id="hero"
        ref={heroRef}
        className={`relative z-10 flex items-center ${
          is3DActive
            ? 'pt-0 pb-6 lg:min-h-[88vh] lg:py-20'
            : 'py-10 lg:min-h-[88vh] lg:py-20'
        } ${
          useCanvasBackdrop
            ? 'bg-transparent'
            : 'bg-gradient-to-b from-stone to-linen'
        }`}
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Mobile reserved stage directly under header and above location line + H1 */}
          {is3DActive && (
            <div
              ref={heroMobileStageRef}
              aria-hidden="true"
              className="mb-2 h-[196px] w-full sm:h-[220px] lg:hidden"
            />
          )}

          <div className="grid items-center gap-8 lg:grid-cols-[55fr_45fr] lg:gap-16">
            {/* Left column (55%) */}
            <div
              ref={heroTextColRef}
              className="space-y-3.5 sm:space-y-5 lg:space-y-6"
            >
              <p className="hero-enter-h1 inline-flex items-center gap-1.5 font-sans text-[15px] leading-snug text-forest">
                <MapPin
                  className="h-4 w-4 shrink-0 text-forest"
                  aria-hidden="true"
                />
                <span>{homeCopy.hero.locationLine}</span>
              </p>

              <h1
                ref={heroH1Ref}
                tabIndex={-1}
                className="hero-enter-h1 max-w-[14ch] text-[36px] leading-[1.04] tracking-[-0.015em] [text-wrap:wrap] sm:text-[clamp(40px,5vw,76px)]"
              >
                {homeCopy.hero.heading}
              </h1>

              <p className="hero-enter-sub prose-measure text-[16px] leading-[1.6] text-charcoal sm:text-[18px] sm:leading-[1.7]">
                {homeCopy.hero.subheadline}
              </p>

              <div className="hero-enter-cta flex flex-col items-start gap-2 pt-1 lg:gap-3 lg:pt-2">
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
                  className="inline-flex min-h-[44px] min-w-[44px] items-center font-sans text-[15px] font-semibold tabular-nums text-forest underline decoration-forest/50 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                >
                  Call {business.phones.guestRelations}
                </TrackedLink>
              </div>

              <div className="hero-enter-cta space-y-0.5 pt-1 font-sans text-[14px] leading-snug text-forest">
                {homeCopy.hero.trustLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>

            {/* Right column (45%): empty visual area for 3D drop when active; hero-room.webp fallback otherwise */}
            <div
              ref={heroRightColRef}
              className={
                is3DActive
                  ? 'hidden lg:ml-auto lg:mr-0 lg:block lg:w-full'
                  : 'mx-auto w-full max-w-[480px] lg:ml-auto lg:mr-0 lg:max-w-none'
              }
            >
              {is3DActive ? (
                <div
                  aria-hidden="true"
                  className="aspect-[4/5] w-full"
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
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-1 font-sans text-[14px] text-forest sm:flex-row sm:gap-6 sm:text-[15px]">
          <span>Aesthetic office: {aestheticStatus}</span>
          <span>Medical practice: {medicalStatus}</span>
        </div>
      </div>

      {/* 2. FIND TREATMENTS BY AREA (transparent when 3D backdrop is live) */}
      <section
        id="explorer"
        ref={explorerRef}
        className={`relative z-10 border-b border-linen ${
          is3DActive ? 'pt-4 pb-20 lg:py-28' : 'py-20 lg:py-28'
        } ${useCanvasBackdrop ? 'bg-transparent' : 'bg-white'}`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Mobile reserved 140px stage directly above section heading */}
          {is3DActive && (
            <div
              ref={explorerMobileStageRef}
              aria-hidden="true"
              className="mb-4 h-[140px] w-full lg:hidden"
            />
          )}

          <div className="grid items-start gap-12 lg:grid-cols-[40fr_60fr] lg:gap-16">
            <div ref={explorerCopyRef} className="space-y-5">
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

            <div ref={explorerPanelRef}>
              <TreatmentExplorer />
            </div>
          </div>
        </div>
      </section>

      {/* 3. CATEGORIES (3 drops float in 180px empty band above cards on desktop, 140px stage above heading on mobile) */}
      <section
        id="categories"
        ref={categoriesRef}
        className={`relative z-10 border-b border-linen ${
          is3DActive ? 'pt-4 pb-20 lg:py-28' : 'py-20 lg:py-28'
        } ${useCanvasBackdrop ? 'bg-transparent' : 'bg-stone'}`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Mobile reserved 140px stage directly above section heading */}
          {is3DActive && (
            <div
              ref={categoriesMobileStageRef}
              aria-hidden="true"
              className="mb-2 h-[140px] w-full lg:hidden"
            />
          )}

          <div ref={categoriesHeaderRef} className="mx-auto max-w-2xl text-center">
            <h2>{homeCopy.categories.heading}</h2>
            <CenteredSectionRule />
          </div>

          <div
            className={`grid gap-8 md:grid-cols-3 ${
              is3DActive ? 'mt-10 lg:mt-0 lg:pt-[180px]' : 'mt-14'
            }`}
          >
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
                  className={`card-interactive flex flex-col rounded-[2px] border border-linen bg-white ${
                    CATEGORY_TOP_BORDER_CLASS[category.id]
                  }`}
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

      {/* 4. PROVIDER (drop + thin forest ring live in the empty half beside the text, never under H2) */}
      <section
        id="provider"
        ref={providerRef}
        className={`relative z-10 border-b border-linen ${
          is3DActive ? 'pt-4 pb-20 lg:py-28' : 'py-20 lg:py-28'
        } ${useCanvasBackdrop ? 'bg-transparent' : 'bg-white'}`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Mobile reserved 140px stage directly above section heading */}
          {is3DActive && (
            <div
              ref={providerMobileStageRef}
              aria-hidden="true"
              className="mb-2 h-[140px] w-full lg:hidden"
            />
          )}

          {is3DActive ? (
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Empty visual half on desktop for the merged drop + thin forest ring */}
              <div
                ref={providerStageRef}
                aria-hidden="true"
                className="hidden lg:col-span-5 lg:block lg:min-h-[460px]"
              />

              {/* Complete provider text + H2 column on right half so the drop never sits under H2 */}
              <div ref={providerTextColRef} className="space-y-6 lg:col-span-7">
                <h2>{homeCopy.provider.heading}</h2>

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
          ) : (
            <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <h2>{homeCopy.provider.heading}</h2>
              </div>

              <div className="space-y-6 lg:col-span-7">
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
          )}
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

          {reviews.length === 0 && (
            <p className="mt-8 text-center font-sans text-[14px] text-forest/85">
              {homeCopy.reviews.emptyNote}
            </p>
          )}
        </div>
      </section>

      {/* 6. REVIEWS (solid white band; rendered only when approved reviews exist) */}
      {reviews.length > 0 && (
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
                      {', '}
                      <ExternalLink
                        href={review.url}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 underline underline-offset-4"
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
          </div>
        </section>
      )}

      {/* 7. VIP TEASER (drop sits in reserved stage above cards or in right margin on ultra-wide, never over a card) */}
      <section
        id="vip"
        ref={vipRef}
        className={`relative z-10 border-b border-linen ${
          is3DActive ? 'pt-4 pb-20 lg:py-28' : 'py-20 lg:py-28'
        } ${useCanvasBackdrop ? 'bg-transparent' : 'bg-linen'}`}
      >
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          {/* Mobile reserved 140px stage directly above section heading */}
          {is3DActive && (
            <div
              ref={vipMobileStageRef}
              aria-hidden="true"
              className="mb-2 h-[140px] w-full lg:hidden"
            />
          )}

          <div ref={vipHeaderRef} className="mx-auto max-w-3xl">
            <h2 className="mx-auto max-w-[26ch]">{homeCopy.vip.heading}</h2>
            <CenteredSectionRule />
          </div>

          {/* Desktop reserved stage directly above the 3 tier cards (hidden on mobile so no empty spacer) */}
          {is3DActive && (
            <div
              ref={vipDesktopStageRef}
              aria-hidden="true"
              className="hidden lg:block lg:h-[180px] lg:w-full"
            />
          )}

          <div
            ref={vipCardsRef}
            className={`grid gap-8 md:grid-cols-3 ${
              is3DActive ? 'mt-10 lg:mt-0' : 'mt-12'
            }`}
          >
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
            <TapLink to="/vip-program" className="btn-secondary">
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

      {/* 10. FINAL CTA (forest band with reserved drop/ripple landing zone directly ABOVE the H2) */}
      <section
        id="final-cta"
        ref={finalCtaRef}
        className={`dark-surface relative z-10 overflow-hidden text-stone ${
          is3DActive ? 'pt-4 pb-24 lg:pt-10 lg:pb-32' : 'py-24 lg:py-32'
        } ${useCanvasBackdrop ? 'bg-transparent' : 'bg-forest'}`}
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

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
          {/* Reserved landing & ripple zone directly ABOVE the H2 */}
          {is3DActive && (
            <div
              ref={finalStageRef}
              aria-hidden="true"
              className="mb-2 h-[140px] w-full lg:mb-4 lg:h-[180px]"
            />
          )}

          <div>
            <h2 className="text-stone">{homeCopy.finalCta.heading}</h2>
            <CenteredSectionRule tone="sage" />
          </div>
          <div className="mt-9 flex flex-col items-center gap-4">
            <TapButton
              type="button"
              onClick={() => openBookingChooser()}
              className="btn-primary-on-dark"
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
    </div>
  );
}
