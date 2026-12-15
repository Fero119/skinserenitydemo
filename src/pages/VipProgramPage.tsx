import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CalendarCheck,
  Check,
  ClipboardCheck,
  Gift,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { seo, vip, vipFaqs } from '../content/site';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  CenteredSectionRule,
  TapButton,
} from '../components/MotionPrimitives';
import { useBooking } from '../context/BookingContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { trackEvent } from '../lib/analytics';

const MIN_SPEND = 500;
const MAX_SPEND = 15000;
const STEP_SPEND = 100;
const DEFAULT_SPEND = 3000;

const BENEFIT_ICONS = [
  ClipboardCheck,
  Wallet,
  Sparkles,
  CalendarCheck,
  Gift,
];

function clampSpend(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_SPEND;
  return Math.min(MAX_SPEND, Math.max(MIN_SPEND, Math.round(value)));
}

function formatDollars(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

function AnimatedDollarValue({ target }: { target: number }) {
  const prefersReducedMotion = useReducedMotion();
  const [displayed, setDisplayed] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    if (prefersReducedMotion) {
      currentRef.current = target;
      setDisplayed(target);
      return;
    }

    const startValue = currentRef.current;
    if (startValue === target) return;

    const duration = 300;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = Math.round(startValue + (target - startValue) * eased);
      currentRef.current = nextValue;
      setDisplayed(nextValue);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
        setDisplayed(target);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, prefersReducedMotion]);

  return <span className="tabular-nums">{formatDollars(displayed)}</span>;
}

export function VipProgramPage() {
  useDocumentMeta(seo.vip.title, seo.vip.description);
  const { openBookingChooser } = useBooking();
  const prefersReducedMotion = useReducedMotion();

  const [spend, setSpend] = useState<number>(DEFAULT_SPEND);
  const [inputValue, setInputValue] = useState<string>(String(DEFAULT_SPEND));
  const estimatorTrackedRef = useRef(false);

  useEffect(() => {
    trackEvent('vip_plan_view');
  }, []);

  const markEstimatorUsed = () => {
    if (!estimatorTrackedRef.current) {
      estimatorTrackedRef.current = true;
      trackEvent('vip_estimator_used');
    }
  };

  const handleSliderChange = (nextValue: number) => {
    const clamped = clampSpend(nextValue);
    setSpend(clamped);
    setInputValue(String(clamped));
    markEstimatorUsed();
  };

  const handleNumberInputChange = (raw: string) => {
    setInputValue(raw);
    const parsed = Number(raw);
    if (raw.trim() !== '' && Number.isFinite(parsed)) {
      setSpend(clampSpend(parsed));
      markEstimatorUsed();
    }
  };

  const handleNumberInputBlur = () => {
    const parsed = Number(inputValue);
    const clamped = clampSpend(
      inputValue.trim() === '' || !Number.isFinite(parsed)
        ? DEFAULT_SPEND
        : parsed
    );
    setSpend(clamped);
    setInputValue(String(clamped));
  };

  // Closest fit: tier whose yearly total (monthlyPrice * 12) is closest to spend without going over
  const closestTier = vip.tiers.reduce<(typeof vip.tiers)[number] | null>(
    (best, tier) => {
      const yearly = tier.monthlyPrice * 12;
      if (yearly <= spend) {
        if (!best || yearly > best.monthlyPrice * 12) {
          return tier;
        }
      }
      return best;
    },
    null
  );

  const openVipBooking = (triggerEl: HTMLElement | null) => {
    openBookingChooser({
      returnFocusEl: triggerEl,
      initialInterest: 'VIP membership',
    });
  };

  return (
    <div>
      {/* Hero band with VIP card visual beside H1 (below on mobile) */}
      <section className="border-b border-linen bg-stone py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <h1 tabIndex={-1} className="font-serif font-normal text-forest">
                VIP Program
              </h1>
              <p className="prose-measure mt-6 text-[19px] leading-[1.7] text-charcoal">
                A monthly membership that banks credit for your treatments and
                saves you 10–20%.
              </p>
            </div>

            <div className="lg:col-span-6">
              <figure className="relative aspect-[4/3] w-full overflow-hidden border border-linen bg-stone">
                <img
                  src="/images/vip-card.webp"
                  alt="Membership card on linen"
                  width={1200}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />

                {/* Tier name drawn on the card face in serif, stone colour; crossfades with closest-fit tier */}
                <div
                  aria-live="polite"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <div className="-translate-x-[5%] translate-y-[4%] -rotate-[16deg] text-center">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={closestTier ? closestTier.id : 'vip-default'}
                        initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: prefersReducedMotion ? 1 : 0 }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.25,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="block font-serif text-[22px] font-normal tracking-[0.06em] text-stone drop-shadow-[0_1px_2px_rgba(31,32,29,0.45)] sm:text-[28px]"
                      >
                        {closestTier ? closestTier.name : 'VIP Program'}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>

                <figcaption className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-full bg-stone/92 px-3 py-1 font-sans text-[12px] leading-none text-forest">
                  Illustrative image
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits band */}
      <section className="border-b border-linen bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif font-normal text-forest">
            What every member receives
          </h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {vip.benefits.map((benefit, index) => {
              const Icon = BENEFIT_ICONS[index % BENEFIT_ICONS.length];
              return (
                <li
                  key={benefit}
                  className="card-interactive flex items-start gap-4 rounded-[2px] border border-linen bg-stone/40 p-6"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-forest/20 bg-white text-forest">
                    <Icon
                      className="h-5 w-5"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-[16px] leading-[1.6] text-charcoal">
                    {benefit}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Savings Estimator & Tiers band */}
      <section
        id="savings-estimator"
        className="border-b border-linen bg-stone py-16 md:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-serif font-normal text-forest">
              Estimate your savings
            </h2>
          </div>

          {/* Estimator controls */}
          <div className="mt-8 rounded-[2px] border border-linen bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="flex-1">
                <label
                  htmlFor="vip-annual-spend-slider"
                  className="block font-serif text-[22px] font-normal text-forest"
                >
                  About how much do you spend on treatments a year?
                </label>

                <div className="mt-5">
                  <input
                    id="vip-annual-spend-slider"
                    type="range"
                    min={MIN_SPEND}
                    max={MAX_SPEND}
                    step={STEP_SPEND}
                    value={spend}
                    onChange={(e) => handleSliderChange(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer accent-forest"
                  />
                  <div className="mt-2 flex justify-between text-[13px] tabular-nums text-charcoal/70">
                    <span>$500</span>
                    <span>$5,000</span>
                    <span>$10,000</span>
                    <span>$15,000</span>
                  </div>
                </div>
              </div>

              <div className="w-full md:w-52">
                <label
                  htmlFor="vip-annual-spend-input"
                  className="block text-[14px] font-semibold text-forest"
                >
                  Annual spend (USD)
                </label>
                <div className="relative mt-1.5">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-serif text-[18px] text-forest"
                  >
                    $
                  </span>
                  <input
                    id="vip-annual-spend-input"
                    type="number"
                    min={MIN_SPEND}
                    max={MAX_SPEND}
                    step={STEP_SPEND}
                    value={inputValue}
                    onChange={(e) => handleNumberInputChange(e.target.value)}
                    onBlur={handleNumberInputBlur}
                    className="min-h-[48px] w-full rounded-[2px] border border-forest/35 bg-white py-2 pr-3.5 pl-8 font-serif text-[20px] tabular-nums text-charcoal"
                  />
                </div>
              </div>
            </div>

            {!closestTier && (
              <p
                role="status"
                aria-live="polite"
                className="mt-5 rounded-[2px] border border-linen bg-stone/70 px-4 py-3 text-[15px] text-charcoal"
              >
                Your spend is below the smallest plan. Pay per treatment, or
                talk to us about it.
              </p>
            )}
          </div>

          {/* Three tier cards */}
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {vip.tiers.map((tier) => {
              const isClosest = closestTier?.id === tier.id;
              const estimatedSavings = Math.round(
                spend * (tier.savingsPercent / 100)
              );

              return (
                <article
                  key={tier.id}
                  className={`flex flex-col justify-between rounded-[2px] bg-white p-6 sm:p-8 ${
                    isClosest
                      ? 'border-2 border-forest'
                      : 'card-interactive border border-linen'
                  }`}
                >
                  <div>
                    <div className="min-h-[24px]">
                      {isClosest && (
                        <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-forest">
                          Closest fit to your spend
                        </p>
                      )}
                    </div>

                    <h3 className="mt-2 font-serif text-[28px] font-normal leading-tight text-forest">
                      {tier.name}
                    </h3>

                    <div className="mt-4 flex items-baseline gap-1.5">
                      <span className="font-serif text-[40px] font-normal leading-none tabular-nums text-forest">
                        ${tier.monthlyPrice}
                      </span>
                      <span className="text-[15px] text-charcoal/75">
                        /month
                      </span>
                    </div>

                    <p className="mt-2 text-[15px] font-semibold text-forest">
                      Save {tier.savingsPercent}%
                    </p>

                    <p className="mt-4 text-[15px] leading-[1.65] text-charcoal">
                      {tier.tagline}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-linen pt-5 text-[15px] text-charcoal">
                      {tier.includes.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check
                            className="mt-1 h-4 w-4 shrink-0 text-forest"
                            strokeWidth={1.8}
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 border-t border-linen pt-5">
                    <p className="text-[15px] text-charcoal">
                      Estimated savings:{' '}
                      <strong className="font-serif text-[20px] font-normal text-forest">
                        <AnimatedDollarValue target={estimatedSavings} /> a year
                      </strong>
                    </p>

                    <TapButton
                      type="button"
                      onClick={(e) => openVipBooking(e.currentTarget)}
                      className="btn-primary mt-5 w-full"
                    >
                      Ask about {tier.name}
                    </TapButton>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-6 max-w-[68ch] text-[14px] leading-relaxed text-charcoal/80">
            Estimate only. Your actual savings depend on the treatments you
            choose and the clinic&apos;s current terms.
          </p>
        </div>
      </section>

      {/* Membership Terms band */}
      <section className="border-b border-linen bg-white py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-serif text-[32px] font-normal text-forest md:text-[38px]">
              Membership terms
            </h2>
            <ul className="mt-6 space-y-3 text-[16px] leading-[1.7] text-charcoal">
              {vip.terms.map((term) => (
                <li key={term} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest"
                  />
                  <span>{term}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[13px] leading-relaxed text-charcoal/75">
              {vip.termsStatus}
            </p>
          </div>
        </div>
      </section>

      {/* VIP FAQ band */}
      <section className="border-b border-linen bg-stone py-16 md:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif font-normal text-forest">Questions</h2>
          <div className="mt-8">
            <FaqAccordion items={vipFaqs} />
          </div>
        </div>
      </section>

      {/* Final CTA band */}
      <section className="bg-linen py-16 md:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-serif font-normal text-forest">
            Start with a complimentary consultation
          </h2>
          <CenteredSectionRule />
          <p className="mx-auto mt-4 max-w-[54ch] text-[17px] leading-[1.7] text-charcoal">
            We&apos;ll help you compare tiers and see whether a VIP membership
            fits your plan.
          </p>
          <div className="mt-8 flex justify-center">
            <TapButton
              type="button"
              onClick={(e) => openVipBooking(e.currentTarget)}
              className="btn-primary"
            >
              Ask about VIP membership
            </TapButton>
          </div>
        </div>
      </section>
    </div>
  );
}
