import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { createScope, createTimeline, stagger } from 'animejs';
import { ExternalLink } from 'lucide-react';
import {
  business,
  getTreatmentsByCategory,
  getVagaroLinks,
  homeCopy,
  provider,
  reviews,
  seo,
  siteMedia,
  treatmentCategories,
  vagaroCopy,
  vip,
} from '../content/site';
import { useBooking } from '../context/BookingContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getOpenStatus } from '../utils/hours';
import { ClinicPhotoPlaceholder } from '../components/ClinicPhotoPlaceholder';
import { EditorialReveal } from '../components/EditorialReveal';
import { FaqAccordion } from '../components/FaqAccordion';
import { FinalCtaBand } from '../components/FinalCtaBand';
import { IllustrativeBadge } from '../components/IllustrativeBadge';
import { NewsletterSignup } from '../components/NewsletterSignup';
import { TrackedLink } from '../components/TrackedLink';
import { TreatmentExplorer } from '../components/TreatmentExplorer';
import { VagaroLink } from '../components/VagaroLink';

const HERO_HEADING_LINES = [
  'Physician-founded',
  'aesthetics and wellness',
  'in Bay Ridge, Brooklyn',
];

const TAP_TRANSITION = { duration: 0.14, ease: [0.22, 1, 0.36, 1] as const };

export function HomePage() {
  useDocumentMeta({
    title: seo.routes.home.title,
    description: seo.routes.home.description,
  });

  const { openBookingChooser } = useBooking();
  const vagaroLinks = getVagaroLinks();
  const heroRef = useRef<HTMLElement | null>(null);
  const [aestheticStatus, setAestheticStatus] = useState(() =>
    getOpenStatus(business.hours.aesthetic)
  );

  // Refresh live open status every minute in America/New_York
  useEffect(() => {
    const updateStatus = () => {
      setAestheticStatus(getOpenStatus(business.hours.aesthetic));
    };
    const intervalId = window.setInterval(updateStatus, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  // Single orchestrated Hero Anime.js v4 timeline (total 1160ms < 1.3s; readable < 1s)
  useEffect(() => {
    if (!heroRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const scope = createScope({ root: heroRef }).add(() => {
      const tl = createTimeline({
        autoplay: true,
      });

      // 1. Split H1 lines slide up from 100% with 90ms stagger (0ms -> 800ms)
      tl.add(
        '.hero-h1-line-inner',
        {
          translateY: ['105%', '0%'],
          duration: 620,
          delay: stagger(90),
          ease: 'outExpo',
        },
        0
      );

      // 2. Hero image slot clip-path reveal over 900ms in the same timeline (80ms -> 980ms)
      tl.add(
        '.hero-image-reveal',
        {
          clipPath: ['inset(100% 0 0 0)', 'inset(0% 0 0 0)'],
          duration: 900,
          ease: 'outExpo',
        },
        80
      );

      // 3. Subheadline fades up 16px (280ms -> 800ms)
      tl.add(
        '.hero-sub',
        {
          opacity: [0, 1],
          translateY: [16, 0],
          duration: 520,
          ease: 'outQuart',
        },
        280
      );

      // 4. Two buttons + trust line fade in (440ms -> 900ms; all copy readable < 1s)
      tl.add(
        '.hero-actions, .hero-trust',
        {
          opacity: [0, 1],
          duration: 460,
          ease: 'outQuart',
        },
        440
      );

      // 5. Open-now floating card slides in from 12px right (640ms -> 1160ms)
      tl.add(
        '.hero-status-card',
        {
          opacity: [0, 1],
          translateX: [12, 0],
          duration: 520,
          ease: 'outQuart',
        },
        640
      );
    });

    return () => {
      scope.revert();
    };
  }, []);

  return (
    <div>
      {/* 1. Hero — mist background with grain overlay, 88vh desktop height, full-bleed mobile image with 32px H1 card overlap */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-mist pb-14 pt-0 lg:flex lg:min-h-[88vh] lg:items-center lg:py-20"
      >
        <div
          aria-hidden="true"
          className="hero-grain pointer-events-none absolute inset-0"
        />

        <div className="relative mx-auto w-full max-w-6xl lg:px-8">
          <div className="grid items-center lg:grid-cols-12 lg:gap-14">
            {/* Hero image column: full-bleed first on mobile, 4:5 rounded-[28px] right column on desktop */}
            <div className="order-1 lg:order-2 lg:col-span-5">
              <div className="relative">
                <div className="hero-image-reveal relative aspect-[4/5] w-full overflow-hidden rounded-none border-b border-ink/10 bg-seaglass/30 lg:rounded-[28px] lg:border">
                  <img
                    src={siteMedia.heroRoom.src}
                    alt={siteMedia.heroRoom.alt}
                    width={siteMedia.heroRoom.width}
                    height={siteMedia.heroRoom.height}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  {/* Bottom-left mist pill positioned cleanly above the mobile 32px overlap and desktop 24px card overlap */}
                  <IllustrativeBadge className="bottom-11 left-4 lg:bottom-10 lg:left-4" />
                </div>

                {/* Desktop floating live office status card overlapping bottom-left corner by 24px */}
                <div className="hero-status-card relative z-20 -mt-6 hidden max-w-[330px] rounded-[16px] border border-ink/10 bg-pearl px-5 py-4 shadow-[var(--shadow-floating)] lg:-ml-4 lg:block">
                  <p className="text-[15px] leading-snug text-ink">
                    <span className="font-semibold text-tide">
                      {homeCopy.hero.officeStatusPrefix}{' '}
                    </span>
                    <span className="tabular-nums">{aestheticStatus.text}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Copy column: overlaps mobile full-bleed hero image by 32px (-mt-8) as a calm card; spacious left column on desktop */}
            <div className="order-2 relative z-10 -mt-8 px-4 sm:px-6 lg:order-1 lg:col-span-7 lg:mt-0 lg:px-0">
              <div className="rounded-[24px] border border-ink/10 bg-mist p-6 shadow-[var(--shadow-floating)] sm:p-8 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
                <h1
                  tabIndex={-1}
                  aria-label={homeCopy.hero.heading}
                  className="font-serif text-[clamp(2.125rem,4.4vw,3.75rem)] font-medium leading-[1.08] tracking-[-0.02em] text-ink"
                >
                  {HERO_HEADING_LINES.map((line, index) => (
                    <span
                      key={line}
                      aria-hidden="true"
                      className="block overflow-hidden pb-[0.06em] -mb-[0.06em]"
                    >
                      <span className="hero-h1-line-inner block">
                        {line}
                        {index < HERO_HEADING_LINES.length - 1 ? ' ' : ''}
                      </span>
                    </span>
                  ))}
                </h1>

                <p className="hero-sub mt-6 max-w-[62ch] text-[18px] leading-[1.6] text-ink/85 md:text-[20px]">
                  {homeCopy.hero.subheading}
                </p>

                <div className="hero-actions mt-8 flex flex-wrap items-center gap-4 sm:gap-6">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    transition={TAP_TRANSITION}
                    onClick={openBookingChooser}
                    className="inline-flex h-[52px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-rose px-6 text-[16px] font-semibold text-pearl transition-colors duration-200 hover:bg-rose-hover"
                  >
                    {homeCopy.hero.primaryCta}
                  </motion.button>

                  <TrackedLink
                    trackingType="phone"
                    phoneLine="guest_relations"
                    href={business.phones.guestRelationsHref}
                    className="inline-flex min-h-[44px] items-center whitespace-nowrap text-[17px] font-medium tabular-nums text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-200 hover:opacity-75"
                  >
                    {homeCopy.hero.secondaryPhoneLabel}
                  </TrackedLink>
                </div>

                {/* 48px (mt-12) breathing room between buttons row and trust line */}
                <p className="hero-trust mt-12 max-w-[62ch] text-[15px] leading-snug text-tide">
                  {homeCopy.hero.trustLine}
                </p>

                {/* Mobile live office status card */}
                <div className="hero-status-card mt-6 rounded-[16px] border border-ink/10 bg-pearl px-5 py-4 lg:hidden">
                  <p className="text-[15px] leading-snug text-ink">
                    <span className="font-semibold text-tide">
                      {homeCopy.hero.officeStatusPrefix}{' '}
                    </span>
                    <span className="tabular-nums">{aestheticStatus.text}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Find treatments by area teaser — pearl */}
      <section className="bg-pearl py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
              {homeCopy.explorerTeaser.heading}
            </h2>
            <p className="mt-4 max-w-[62ch] text-[17px] leading-[1.6] text-ink/80 md:text-[18px]">
              {homeCopy.explorerTeaser.subheading}
            </p>
          </div>

          <div className="mt-8">
            <TreatmentExplorer />
          </div>

          <div className="mt-8">
            <Link
              to="/treatments"
              className="inline-flex h-[52px] items-center justify-center whitespace-nowrap rounded-full border border-tide bg-transparent px-6 text-[16px] font-semibold text-tide transition-colors duration-200 hover:bg-mist"
            >
              {homeCopy.explorerTeaser.browseAllLabel}
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Three asymmetric category cards — mist */}
      <section className="bg-mist py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
            {homeCopy.categoriesSection.heading}
          </h2>

          <div className="mt-8 grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-4">
            {treatmentCategories.map((category, index) => {
              const items = getTreatmentsByCategory(category.slug);
              const isPrimaryCard = index === 0;

              return (
                <article
                  key={category.slug}
                  className={`card-interactive group flex h-full flex-col justify-between overflow-hidden rounded-[16px] border border-ink/10 bg-pearl ${
                    isPrimaryCard ? 'md:col-span-2 lg:col-span-2' : 'lg:col-span-1'
                  }`}
                >
                  <div>
                    <div className="relative aspect-[3/2] w-full overflow-hidden border-b border-ink/10 bg-mist">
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

                    <div className="p-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif text-[22px] font-medium leading-snug text-ink">
                          {category.name}
                        </h3>
                        <span className="text-[15px] tabular-nums text-tide">
                          {items.length} treatments
                        </span>
                      </div>

                      <ul className="mt-5 space-y-2 border-t border-ink/10 pt-5 text-[16px] text-ink/85">
                        {category.exampleNames.map((example) => (
                          <li key={example}>{example}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-0">
                    <Link
                      to={`/treatments/${category.slug}`}
                      className="inline-flex min-h-[44px] items-center font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-200 hover:opacity-75"
                    >
                      {homeCopy.categoriesSection.linkPrefix}
                      {category.name}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Provider section — pearl */}
      <section className="bg-pearl py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <EditorialReveal>
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Restyled clinic portrait placeholder */}
              <div className="lg:col-span-5">
                <ClinicPhotoPlaceholder
                  label={homeCopy.providerSection.imagePlaceholder}
                  aspectClass="aspect-[4/5]"
                  radiusClass="rounded-[28px]"
                />
              </div>

              {/* Bio & credentials */}
              <div className="lg:col-span-7">
                <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
                  {homeCopy.providerSection.heading}
                </h2>

                <p className="mt-5 max-w-[62ch] text-[17px] leading-[1.6] text-ink/85 md:text-[18px]">
                  {homeCopy.providerSection.body}
                </p>

                <p className="mt-4 text-[16px] font-medium text-tide">
                  {provider.name} · {provider.title}
                </p>

                <ul className="mt-6 space-y-3 border-t border-ink/10 pt-6">
                  {provider.credentials.map((credential) => (
                    <li
                      key={credential}
                      className="flex items-start gap-3 text-[16px] leading-[1.55] text-ink/85 md:text-[17px]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-tide"
                      />
                      <span>{credential}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <Link
                    to="/about"
                    className="inline-flex h-[52px] items-center justify-center whitespace-nowrap rounded-full border border-tide bg-transparent px-6 text-[16px] font-semibold text-tide transition-colors duration-200 hover:bg-mist"
                  >
                    {homeCopy.providerSection.linkLabel}
                  </Link>
                </div>
              </div>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* 5. How it works — mist */}
      <section className="bg-mist py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
            {homeCopy.howItWorks.heading}
          </h2>

          <ol className="mt-10 grid items-stretch gap-6 md:grid-cols-3">
            {homeCopy.howItWorks.steps.map((step) => (
              <li
                key={step.number}
                className="flex h-full flex-col rounded-[16px] border border-ink/10 bg-pearl p-6"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-seaglass/55 font-serif text-[20px] font-medium tabular-nums text-ink"
                >
                  {step.number}
                </span>
                <h3 className="mt-5 font-serif text-[22px] font-medium text-ink">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-[62ch] text-[16px] leading-[1.6] text-ink/80 md:text-[17px]">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-10">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={TAP_TRANSITION}
              onClick={openBookingChooser}
              className="inline-flex h-[52px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-rose px-6 text-[16px] font-semibold text-pearl transition-colors duration-200 hover:bg-rose-hover"
            >
              {homeCopy.howItWorks.ctaLabel}
            </motion.button>
          </div>
        </div>
      </section>

      {/* 6. Reviews — pearl */}
      <section className="bg-pearl py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
            {homeCopy.reviewsSection.heading}
          </h2>

          {reviews.length === 0 ? (
            <div className="mt-8 rounded-[16px] border border-dashed border-ink/25 bg-mist p-6">
              <p className="max-w-[62ch] text-[17px] leading-[1.6] text-ink/85">
                {homeCopy.reviewsSection.emptyPlaceholder}
              </p>
            </div>
          ) : (
            <div className="mt-8 grid items-stretch gap-6 md:grid-cols-3">
              {reviews.map((review, index) => (
                <figure
                  key={`${review.name}-${index}`}
                  className="flex h-full flex-col justify-between rounded-[16px] border border-ink/10 bg-mist p-6"
                >
                  <blockquote className="max-w-[62ch] text-[17px] leading-[1.6] text-ink">
                    &ldquo;{review.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-4 text-[15px] text-tide">
                    <span className="font-medium text-ink">{review.name}</span>
                    <span aria-hidden="true"> · </span>
                    <a
                      href={review.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-tide/40 underline-offset-4"
                    >
                      {review.source}
                    </a>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          <p className="mt-4 max-w-[62ch] text-[15px] text-ink/70">
            {homeCopy.reviewsSection.disclaimer}
          </p>
        </div>
      </section>

      {/* 7. VIP teaser — mist */}
      <section className="bg-mist py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
              {homeCopy.vipTeaser.heading}
            </h2>
          </div>

          <div className="mt-8 grid items-stretch gap-6 md:grid-cols-3">
            {vip.tiers.map((tier) => (
              <div
                key={tier.name}
                className="card-interactive flex h-full flex-col justify-between rounded-[16px] border border-ink/10 bg-pearl p-6"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-serif text-[22px] font-medium text-ink">
                      {tier.name}
                    </h3>
                    <span className="text-[15px] font-medium tabular-nums text-tide">
                      {tier.savings}
                    </span>
                  </div>
                  <p className="mt-3 font-serif text-[28px] font-medium tabular-nums text-ink">
                    {tier.priceMonthly}
                  </p>
                </div>
                <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.55] text-ink/80">
                  {tier.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              to="/vip-program"
              className="inline-flex h-[52px] items-center justify-center whitespace-nowrap rounded-full border border-tide bg-transparent px-6 text-[16px] font-semibold text-tide transition-colors duration-200 hover:bg-pearl"
            >
              {homeCopy.vipTeaser.linkLabel}
            </Link>
          </div>
        </div>
      </section>

      {/* 8. FAQ accordion — pearl */}
      <section className="bg-pearl py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
                {homeCopy.faqSection.heading}
              </h2>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={homeCopy.faqSection.items} />
            </div>
          </div>
        </div>
      </section>

      {/* 9. Final CTA band — ink */}
      <FinalCtaBand />

      {/* 10. Optional "Book, gift and shop online" Vagaro strip — pearl (only rendered when visible) */}
      {vagaroLinks.length > 0 && (
        <section className="bg-pearl py-14 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
                {vagaroCopy.homeHeading}
              </h2>
              <p className="mt-3 max-w-[62ch] text-[16px] leading-[1.6] text-ink/80 md:text-[17px]">
                {vagaroCopy.homeSubheading}
              </p>
            </div>

            <div
              className={`-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:items-stretch lg:overflow-visible lg:px-0 lg:pb-0 ${
                vagaroLinks.length === 1
                  ? 'lg:grid-cols-1'
                  : vagaroLinks.length === 2
                    ? 'lg:grid-cols-2'
                    : vagaroLinks.length === 3
                      ? 'lg:grid-cols-3'
                      : 'lg:grid-cols-4'
              }`}
            >
              {vagaroLinks.map((link) => (
                <VagaroLink
                  key={link.key}
                  link={link}
                  showIcon={false}
                  className="card-interactive flex w-[260px] shrink-0 snap-start flex-col justify-between rounded-[16px] border border-ink/10 bg-mist p-6 lg:w-auto"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-serif text-[20px] font-medium leading-snug text-ink">
                        {link.label}
                      </span>
                      <ExternalLink
                        className="mt-1 h-4 w-4 shrink-0 text-tide"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-2.5 max-w-[62ch] text-[15px] leading-[1.55] text-ink/80">
                      {link.blurb}
                    </p>
                  </div>
                </VagaroLink>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 11. Newsletter strip — mist */}
      <section className="bg-mist py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <NewsletterSignup variant="strip" />
        </div>
      </section>
    </div>
  );
}
