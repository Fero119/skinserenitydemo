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
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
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
import type {
  CategoryCardId,
  PoolPointerEvent,
} from '../three/SerenityDropScene';

const SerenityDropScene = lazy(() => import('../three/SerenityDropScene'));

const CATEGORY_TOP_BORDER_CLASS: Record<CategoryCardId, string> = {
  'cat-injectables': 'border-t-[3px] border-t-[#C9D6CE]',
  'cat-face-body': 'border-t-[3px] border-t-[#A4B7AB]',
  'cat-wellness': 'border-t-[3px] border-t-[#7F9C8E]',
};

const HERO_SCROLL_SPRING = { stiffness: 90, damping: 22 } as const;

export function HomePage() {
  useDocumentMeta(seo.home.title, seo.home.description);
  const { openBookingChooser } = useBooking();
  const dropCapability = useSerenityDropCapability();
  const is3DActive = dropCapability.enabled;
  const isReducedMotionStill = dropCapability.reducedMotionStill;
  const shouldLoad3D = is3DActive || isReducedMotionStill;

  const [idleReady, setIdleReady] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [hoveredCategoryId, setHoveredCategoryId] =
    useState<CategoryCardId | null>(null);
  const [finalLandingState, setFinalLandingState] = useState<{
    runId: number;
    armed: boolean;
  }>({ runId: 0, armed: true });
  const finalLandingArmedRef = useRef<boolean>(true);
  const [poolOverlayActive, setPoolOverlayActive] = useState(true);
  const poolPointerHandlerRef = useRef<((event: PoolPointerEvent) => void) | null>(
    null
  );
  const touchTapRef = useRef<{
    id: number;
    x: number;
    y: number;
    timeMs: number;
  } | null>(null);

  // Load the 3D chunk only after the page is idle (1.5s timeout) and only on Home
  useEffect(() => {
    if (!shouldLoad3D) {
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
  }, [shouldLoad3D]);

  // Preload hero-room.webp ONLY when neither animated 3D nor reduced-motion still 3D will run
  useEffect(() => {
    if (shouldLoad3D || typeof document === 'undefined') {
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
  }, [shouldLoad3D]);

  const useCanvasBackdrop = is3DActive && sceneReady;

  // Section refs for scroll-driven 3D story ("The Serenity Drop")
  const heroRef = useRef<HTMLElement | null>(null);
  const heroStickyRef = useRef<HTMLDivElement | null>(null);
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
  const vipHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const vipCardsRef = useRef<HTMLDivElement | null>(null);
  const vipMobileStageRef = useRef<HTMLDivElement | null>(null);

  const faqRef = useRef<HTMLElement | null>(null);
  const locationRef = useRef<HTMLElement | null>(null);

  const finalCtaRef = useRef<HTMLElement | null>(null);
  const finalApproachStageRef = useRef<HTMLDivElement | null>(null);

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
      heroSticky: heroStickyRef,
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
      vipHeading: vipHeadingRef,
      vipCards: vipCardsRef,
      vipMobileStage: vipMobileStageRef,

      location: locationRef,
      finalCta: finalCtaRef,
      finalApproachStage: finalApproachStageRef,
    }),
    [categoryRefs]
  );

  // Hero scroll progress p (0 -> 1) across sticky 260vh (200vh phone) container
  const { scrollYProgress: heroRawP } = useScroll({
    target: heroRef,
    offset: ['start start', 'end end'],
  });
  const heroSmoothP = useSpring(heroRawP, HERO_SCROLL_SPRING);
  const heroTextOpacity = useTransform(heroSmoothP, [0.7, 0.85], [1, 0]);
  const heroTextY = useTransform(heroSmoothP, [0.7, 0.85], [0, -40]);
  const scrollHintOpacity = useTransform(heroSmoothP, [0.02, 0.055], [1, 0]);

  // Keep the transparent pool pointer overlay active only while the hero serum pool is visible
  useEffect(() => {
    if (!is3DActive) {
      setPoolOverlayActive(false);
      return;
    }
    const updateActive = (v: number) => {
      const next = v < 0.9;
      setPoolOverlayActive((prev) => (prev === next ? prev : next));
    };
    updateActive(heroSmoothP.get());
    return heroSmoothP.on('change', updateActive);
  }, [heroSmoothP, is3DActive]);

  // Trigger Final CTA drop fall & 3 DOM SVG rings when #final-cta is 40% in view.
  // Plays once per visit; re-arms ONLY if the visitor scrolls back above the band.
  useEffect(() => {
    if (dropCapability.prefersReducedMotion) {
      return;
    }

    const evaluateFinalCta = () => {
      const el = finalCtaRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;

      // Re-arm only when the visitor scrolls completely back ABOVE the band
      if (rect.top >= vh) {
        if (!finalLandingArmedRef.current) {
          finalLandingArmedRef.current = true;
          setFinalLandingState((prev) =>
            prev.armed ? prev : { ...prev, armed: true }
          );
        }
        return;
      }

      const visibleHeight = Math.max(
        0,
        Math.min(rect.bottom, vh) - Math.max(rect.top, 0)
      );
      const visibleRatio = rect.height > 0 ? visibleHeight / rect.height : 0;

      if (finalLandingArmedRef.current && visibleRatio >= 0.4) {
        finalLandingArmedRef.current = false;
        setFinalLandingState((prev) => ({
          runId: prev.runId + 1,
          armed: false,
        }));
      }
    };

    evaluateFinalCta();

    window.addEventListener('scroll', evaluateFinalCta, { passive: true });
    window.addEventListener('resize', evaluateFinalCta, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (
      typeof IntersectionObserver !== 'undefined' &&
      finalCtaRef.current
    ) {
      observer = new IntersectionObserver(evaluateFinalCta, {
        threshold: [0, 0.4],
      });
      observer.observe(finalCtaRef.current);
    }

    return () => {
      window.removeEventListener('scroll', evaluateFinalCta);
      window.removeEventListener('resize', evaluateFinalCta);
      observer?.disconnect();
    };
  }, [dropCapability.prefersReducedMotion]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const aestheticStatus = getOpenStatus(business.hours.aesthetic);
  const medicalStatus = getOpenStatus(business.hours.medical);
  const aestheticWeeklyRows = getWeeklyHourRows(business.hours.aesthetic);
  const medicalWeeklyRows = getWeeklyHourRows(business.hours.medical);

  const heroTextContent = (
    <>
      <p className="hero-enter-h1 inline-flex items-center gap-1.5 font-sans text-[14px] leading-snug text-forest sm:text-[15px]">
        <MapPin
          className="h-4 w-4 shrink-0 text-forest"
          aria-hidden="true"
        />
        <span>{homeCopy.hero.locationLine}</span>
      </p>

      <h1
        ref={heroH1Ref}
        tabIndex={-1}
        className="hero-enter-h1 max-w-[18ch] text-[30px] leading-[1.06] tracking-[-0.015em] [text-wrap:wrap] sm:text-[clamp(40px,5vw,76px)] sm:leading-[1.04] xl:text-[clamp(44px,5.2vw,84px)] xl:leading-[1.02] xl:tracking-[-0.02em]"
      >
        {homeCopy.hero.heading}
      </h1>

      <p className="hero-enter-sub prose-measure text-[14.5px] leading-[1.5] text-charcoal sm:text-[18px] sm:leading-[1.7]">
        {homeCopy.hero.subheadline}
      </p>

      <div className="hero-enter-cta flex flex-col items-start gap-1 pt-0.5 sm:gap-2 sm:pt-1 lg:gap-3 lg:pt-2">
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

      <div className="hero-enter-cta space-y-0.5 font-sans text-[13px] leading-snug text-forest sm:pt-1 sm:text-[14px]">
        {homeCopy.hero.trustLines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </>
  );

  return (
    <div className="relative">
      {/* Fixed 3D background layer for full animated story (idle-loaded so text paints first; unmounts when leaving Home) */}
      {is3DActive && idleReady && (
        <Suspense fallback={null}>
          <SerenityDropScene
            sectionRefs={serenitySectionRefs}
            heroProgress={heroSmoothP}
            poolPointerHandlerRef={poolPointerHandlerRef}
            hoveredCategoryId={hoveredCategoryId}
            isMobile={dropCapability.isMobile}
            isPhone={dropCapability.isPhone}
            isSoftwareGl={dropCapability.isSoftwareGl}
            finalLandingRunId={finalLandingState.runId}
            finalLandingArmed={finalLandingState.armed}
            onReady={handleSceneReady}
          />
        </Suspense>
      )}

      {/* 1. HERO:
          - Full 3D active: 260vh (200vh phone) native sticky container driven by scroll progress p (0 -> 1)
          - Reduced motion + WebGL: normal-height hero with one static 3D frame (drop over calm pool with single soft ring)
          - No WebGL or deviceMemory <= 4: normal-height hero with hero-room.webp */}
      {is3DActive ? (
        <section
          id="hero"
          ref={heroRef}
          className={`relative z-10 h-[200vh] md:h-[260vh] ${
            useCanvasBackdrop
              ? 'bg-transparent'
              : 'bg-gradient-to-b from-stone to-linen'
          }`}
        >
          <div
            ref={heroStickyRef}
            className="sticky top-0 flex h-[100dvh] w-full items-start pt-3 pb-6 md:h-screen md:items-center md:pt-8 md:pb-24"
          >
            {/* Transparent DOM overlay strictly over the pool area: forwards desktop mouse moves and touch taps while canvas stays pointer-events-none */}
            {useCanvasBackdrop && poolOverlayActive && (
              <div
                data-pool-pointer-overlay
                aria-hidden="true"
                onPointerMove={(e) => {
                  if (e.pointerType === 'touch') return;
                  poolPointerHandlerRef.current?.({
                    clientX: e.clientX,
                    clientY: e.clientY,
                    isTap: false,
                  });
                }}
                onPointerDown={(e) => {
                  if (e.pointerType === 'touch') {
                    touchTapRef.current = {
                      id: e.pointerId,
                      x: e.clientX,
                      y: e.clientY,
                      timeMs: performance.now(),
                    };
                    return;
                  }
                  poolPointerHandlerRef.current?.({
                    clientX: e.clientX,
                    clientY: e.clientY,
                    isTap: false,
                  });
                }}
                onPointerUp={(e) => {
                  if (e.pointerType !== 'touch') return;
                  const start = touchTapRef.current;
                  touchTapRef.current = null;
                  if (!start || start.id !== e.pointerId) return;
                  const dist = Math.hypot(
                    e.clientX - start.x,
                    e.clientY - start.y
                  );
                  const elapsed = performance.now() - start.timeMs;
                  if (dist < 18 && elapsed < 500) {
                    poolPointerHandlerRef.current?.({
                      clientX: e.clientX,
                      clientY: e.clientY,
                      isTap: true,
                    });
                  }
                }}
                onPointerCancel={() => {
                  touchTapRef.current = null;
                }}
                className="absolute inset-x-0 bottom-0 z-10 h-[45%] md:h-[56%]"
              />
            )}

            <div className="pointer-events-none relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid items-center gap-8 md:grid-cols-2 lg:gap-12 xl:gap-14">
                {/* Left 50% on tablet/desktop; top half on phone so pool & drop sit cleanly below the CTA */}
                <motion.div
                  ref={heroTextColRef}
                  style={{ opacity: heroTextOpacity, y: heroTextY }}
                  className="pointer-events-auto space-y-2 sm:space-y-4 lg:space-y-5"
                >
                  {heroTextContent}
                </motion.div>

                {/* Right 50%: open stage for the 3D drop, serum pool, splash, and rebound */}
                <div
                  ref={heroRightColRef}
                  aria-hidden="true"
                  className="pointer-events-none hidden md:block md:w-full"
                />
              </div>
            </div>
          </div>

          {/* Bottom-right "Scroll" hint: thin 32px vertical line with slowly sliding sage dot, fades out once p > 0.05 */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: scrollHintOpacity }}
            className="pointer-events-none fixed bottom-[92px] right-4 z-20 flex flex-col items-center gap-2 md:bottom-8 md:right-8"
          >
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
              Scroll
            </span>
            <span className="relative block h-8 w-px bg-forest/30">
              <span className="hero-scroll-dot absolute left-1/2 top-0 block h-1.5 w-1.5 rounded-full bg-sage" />
            </span>
          </motion.div>
        </section>
      ) : (
        <section
          id="hero"
          ref={heroRef}
          className={`relative z-10 flex items-center overflow-hidden py-10 lg:min-h-[88vh] lg:py-20 ${
            isReducedMotionStill && sceneReady
              ? 'bg-stone'
              : 'bg-gradient-to-b from-stone to-linen'
          }`}
        >
          {/* Reduced-motion still frame: drop resting above calm pool with a single soft ring (zero loop/motion) */}
          {isReducedMotionStill && idleReady && (
            <Suspense fallback={null}>
              <SerenityDropScene
                sectionRefs={serenitySectionRefs}
                hoveredCategoryId={null}
                isMobile={dropCapability.isMobile}
                isPhone={dropCapability.isPhone}
                isSoftwareGl={dropCapability.isSoftwareGl}
                staticHeroOnly
                finalLandingRunId={0}
                finalLandingArmed={false}
                onReady={handleSceneReady}
              />
            </Suspense>
          )}

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-8 lg:grid-cols-[52fr_48fr] lg:gap-12 xl:gap-14">
              {/* Left column (52% on desktop) */}
              <div
                ref={heroTextColRef}
                className="space-y-3.5 sm:space-y-5 lg:space-y-6"
              >
                {heroTextContent}
              </div>

              {/* Right column: open stage for reduced-motion still pool, or hero-room.webp fallback */}
              <div
                ref={heroRightColRef}
                className={
                  isReducedMotionStill
                    ? 'hidden lg:ml-auto lg:mr-0 lg:block lg:w-full'
                    : 'mx-auto w-full max-w-[480px] lg:ml-auto lg:mr-0 lg:max-w-none'
                }
              >
                {isReducedMotionStill ? (
                  <div aria-hidden="true" className="aspect-[4/5] w-full" />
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

            {/* Mobile bottom space under text when reduced-motion still pool is rendered */}
            {isReducedMotionStill && (
              <div aria-hidden="true" className="h-[240px] w-full lg:hidden" />
            )}
          </div>
        </section>
      )}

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
          is3DActive ? 'pt-8 pb-20 lg:py-28' : 'py-20 lg:py-28'
        } ${useCanvasBackdrop ? 'bg-transparent' : 'bg-white'}`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Mobile reserved 180px stage directly above section heading for drop + camera-facing ring */}
          {is3DActive && (
            <div
              ref={providerMobileStageRef}
              aria-hidden="true"
              className="mb-4 h-[180px] w-full lg:hidden"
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

      {/* 7. VIP TEASER (desktop drop sits to the right of the heading, vertically centred, scale 0.7, >=48px clear space) */}
      <section
        id="vip"
        ref={vipRef}
        className={`relative z-10 border-b border-linen ${
          is3DActive ? 'pt-12 pb-20 lg:py-28' : 'py-20 lg:py-28'
        } ${useCanvasBackdrop ? 'bg-transparent' : 'bg-linen'}`}
      >
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          {/* Mobile reserved 168px stage directly above section heading with >=48px clearance */}
          {is3DActive && (
            <div
              ref={vipMobileStageRef}
              aria-hidden="true"
              className="mb-8 h-[168px] w-full lg:hidden"
            />
          )}

          <div ref={vipHeaderRef} className="mx-auto max-w-3xl">
            <h2 ref={vipHeadingRef} className="mx-auto max-w-[22ch]">
              {homeCopy.vip.heading}
            </h2>
            <CenteredSectionRule />
          </div>

          <div
            ref={vipCardsRef}
            className="mt-12 grid gap-8 md:grid-cols-3 lg:mt-16"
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

      {/* 9. LOCATION (stone band; transparent over matching #EAEAE4 canvas plane so drop hovers just above Final CTA) */}
      <section
        id="location"
        ref={locationRef}
        className={`relative z-10 border-b border-linen ${
          is3DActive ? 'pt-20 pb-0 lg:pt-28 lg:pb-0' : 'py-20 lg:py-28'
        } ${useCanvasBackdrop ? 'bg-transparent' : 'bg-stone'}`}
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

          {/* Open stone approach zone directly above Final CTA top edge where the 3D drop rests and falls */}
          {is3DActive && (
            <div
              ref={finalApproachStageRef}
              aria-hidden="true"
              className="mt-8 h-[152px] w-full lg:mt-10 lg:h-[208px]"
            />
          )}
        </div>
      </section>

      {/* 10. FINAL CTA (solid forest band; 3 expanding SVG rings bloom from behind H2 when 40% in view) */}
      <section
        id="final-cta"
        ref={finalCtaRef}
        className="dark-surface relative z-10 overflow-hidden bg-forest py-24 text-stone lg:py-32"
      >
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
          <div className="relative flex flex-col items-center">
            {/* Reduced motion: single static faint ring behind the H2 */}
            {dropCapability.prefersReducedMotion && (
              <svg
                aria-hidden="true"
                width="420"
                height="420"
                viewBox="0 0 420 420"
                className="pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2"
              >
                <circle
                  cx="210"
                  cy="210"
                  r="185"
                  fill="none"
                  stroke="#A4B7AB"
                  strokeWidth="1.5"
                  opacity="0.28"
                />
              </svg>
            )}

            {/* 3 thin SVG sage rings expanding from centre behind the H2 (r: 0 -> 420px, opacity: 0.8 -> 0, 1.6s, 300ms apart) */}
            {!dropCapability.prefersReducedMotion &&
              finalLandingState.runId > 0 && (
                <svg
                  key={finalLandingState.runId}
                  data-final-rings-run={finalLandingState.runId}
                  aria-hidden="true"
                  width="844"
                  height="844"
                  viewBox="0 0 844 844"
                  className="pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 overflow-visible"
                >
                  {[1, 2, 3].map((idx) => (
                    <circle
                      key={idx}
                      cx="422"
                      cy="422"
                      r="420"
                      fill="none"
                      stroke="#A4B7AB"
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
                      className={`serenity-final-ring serenity-final-ring-${idx} ${
                        useCanvasBackdrop ? '' : 'serenity-final-ring-immediate'
                      }`}
                    />
                  ))}
                </svg>
              )}

            <h2 className="relative z-10 text-stone">
              {homeCopy.finalCta.heading}
            </h2>
            <div className="relative z-10">
              <CenteredSectionRule tone="sage" />
            </div>
          </div>

          <div className="relative z-10 mt-9 flex flex-col items-center gap-4">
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
