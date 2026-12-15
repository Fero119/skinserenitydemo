import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  CalendarCheck,
  Check,
  ClipboardCheck,
  Gift,
  Wallet,
} from 'lucide-react';
import {
  getVagaroLinks,
  seo,
  siteMedia,
  vagaroCopy,
  vip,
  vipCopy,
  type VipTier,
} from '../content/site';
import { useBooking } from '../context/BookingContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { trackEvent } from '../lib/analytics';
import { EditorialReveal } from '../components/EditorialReveal';
import { FaqAccordion } from '../components/FaqAccordion';
import { IllustrativeBadge } from '../components/IllustrativeBadge';
import { VagaroLink } from '../components/VagaroLink';
import {
  getClosestFitVipTier,
  VipSavingsEstimator,
} from '../components/VipSavingsEstimator';

const BENEFIT_ICONS = [
  ClipboardCheck,
  Wallet,
  Activity,
  CalendarCheck,
  Gift,
];

export function VipProgramPage() {
  useDocumentMeta({
    title: seo.routes.vip.title,
    description: seo.routes.vip.description,
  });

  const { openBookingChooser } = useBooking();
  const membersLink = getVagaroLinks().find((link) => link.key === 'members');
  const [closestTier, setClosestTier] = useState<VipTier | null>(() =>
    getClosestFitVipTier(vipCopy.estimator.defaultSpend)
  );

  useEffect(() => {
    trackEvent('vip_plan_view');
  }, []);

  const handleAskAboutVip = () => {
    openBookingChooser({
      initialInterest: 'VIP membership',
      startInForm: true,
    });
  };

  const cardTierLabel = closestTier?.name ?? 'VIP';

  return (
    <div>
      {/* Header & Benefits — mist */}
      <section className="bg-mist py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <h1
                tabIndex={-1}
                className="font-serif text-[clamp(2.5rem,4.5vw,3.75rem)] font-medium leading-[1.1] tracking-[-0.02em] text-ink"
              >
                {vipCopy.heading}
              </h1>
              <p className="mt-5 max-w-[62ch] text-[18px] leading-[1.6] text-ink/85 md:text-[20px]">
                {vipCopy.subheading}
              </p>
            </div>

            {/* VIP membership card photo with live crossfading tier name drawn in Newsreader pearl */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[28px] border border-ink/10 bg-pearl">
                <img
                  src={siteMedia.vipCard.src}
                  alt={siteMedia.vipCard.alt}
                  width={siteMedia.vipCard.width}
                  height={siteMedia.vipCard.height}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />

                {/* Tier name drawn directly ON the angled teal membership card in Newsreader pearl; crossfades when savings slider changes */}
                <div
                  aria-live="polite"
                  className="pointer-events-none absolute left-[46.5%] top-[59%] -translate-x-1/2 -translate-y-1/2 rotate-[13deg] select-none text-center"
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={cardTierLabel}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="block whitespace-nowrap font-serif text-[22px] font-medium tracking-[0.01em] text-pearl drop-shadow-[0_1px_2px_rgba(20,38,43,0.35)] sm:text-[26px]"
                    >
                      {cardTierLabel}
                    </motion.span>
                  </AnimatePresence>
                </div>

                <IllustrativeBadge />
              </div>
            </div>
          </div>

          <div className="mt-12">
            <h2 className="font-serif text-[26px] font-medium tracking-[-0.01em] text-ink sm:text-[28px]">
              {vipCopy.benefitsHeading}
            </h2>
            <ul className="mt-6 grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {vip.benefits.map((benefit, index) => {
                const IconComponent = BENEFIT_ICONS[index % BENEFIT_ICONS.length];
                return (
                  <li
                    key={benefit}
                    className="flex h-full items-start gap-3.5 rounded-[16px] border border-ink/10 bg-pearl p-6"
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-seaglass/45 text-tide"
                    >
                      <IconComponent className="h-5 w-5" />
                    </span>
                    <span className="pt-1 text-[16px] leading-[1.5] text-ink/90">
                      {benefit}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* Three tier cards (no "most popular" or "best value" labels) — pearl */}
      <section className="bg-pearl py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
            {vipCopy.tiersHeading}
          </h2>

          <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-3">
            {vip.tiers.map((tier) => (
              <article
                key={tier.name}
                className="card-interactive flex h-full flex-col justify-between rounded-[16px] border border-ink/10 bg-mist p-6"
              >
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-[22px] font-medium text-ink">
                      {tier.name}
                    </h3>
                    <span className="text-[15px] font-semibold tabular-nums text-tide">
                      {tier.saveLabel}
                    </span>
                  </div>

                  <p className="mt-4 font-serif text-[32px] font-medium tabular-nums text-ink">
                    {tier.priceMonthly}
                  </p>

                  <p className="mt-3 max-w-[62ch] text-[16px] leading-[1.6] text-ink/85">
                    {tier.description}
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-ink/10 pt-5">
                    {tier.includes.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[16px] text-ink/85"
                      >
                        <Check
                          aria-hidden="true"
                          className="mt-1 h-4 w-4 shrink-0 text-tide"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                    onClick={handleAskAboutVip}
                    className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-rose px-6 text-[16px] font-semibold text-pearl transition-colors duration-200 hover:bg-rose-hover"
                  >
                    {vipCopy.askButtonPrefix}
                    {tier.name}
                  </motion.button>
                </div>
              </article>
            ))}
          </div>

          {membersLink && (
            <div className="mt-8">
              <VagaroLink
                link={membersLink}
                iconClassName="h-4 w-4 shrink-0"
                className="inline-flex h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-tide bg-transparent px-6 text-[16px] font-semibold text-tide transition-colors duration-200 hover:bg-mist"
              >
                <span>{vagaroCopy.vipManageLabel}</span>
              </VagaroLink>
            </div>
          )}
        </div>
      </section>

      {/* Interactive Savings Estimator — mist */}
      <section className="bg-mist py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <VipSavingsEstimator onClosestTierChange={setClosestTier} />
        </div>
      </section>

      {/* Membership terms — pearl */}
      <section className="bg-pearl py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
              {vipCopy.termsHeading}
            </h2>
            <ul className="mt-6 space-y-3">
              {vip.terms.map((term) => (
                <li
                  key={term}
                  className="flex items-start gap-3 text-[17px] leading-[1.6] text-ink/85"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-tide"
                  />
                  <span>{term}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-[62ch] text-[14px] text-ink/70">
              {vip.termsStatus}
            </p>
          </div>
        </div>
      </section>

      {/* VIP FAQ — mist */}
      <section className="bg-mist py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
                {vipCopy.faqHeading}
              </h2>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={vipCopy.faqs} />
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA — ink with 18% decorative cta-water.webp backdrop */}
      <section className="relative overflow-hidden bg-ink py-16 text-mist md:py-24">
        <img
          src={siteMedia.ctaWater.src}
          alt=""
          aria-hidden="true"
          width={siteMedia.ctaWater.width}
          height={siteMedia.ctaWater.height}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.18]"
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <EditorialReveal className="max-w-3xl">
            <h2 className="font-serif text-[35px] font-medium leading-[1.15] tracking-[-0.01em] text-mist sm:text-[44px]">
              {vipCopy.finalCtaHeading}
            </h2>
            <div className="mt-8">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                onClick={handleAskAboutVip}
                className="inline-flex h-[52px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-rose px-6 text-[16px] font-semibold text-pearl transition-colors duration-200 hover:bg-rose-hover"
              >
                {vipCopy.finalCtaButton}
              </motion.button>
            </div>
          </EditorialReveal>
        </div>
      </section>
    </div>
  );
}
