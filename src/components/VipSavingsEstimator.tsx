import { useEffect, useRef, useState } from 'react';
import { animate } from 'motion/react';
import { vip, vipCopy, type VipTier } from '../content/site';
import { trackEvent } from '../lib/analytics';

export function getClosestFitVipTier(spend: number): VipTier | null {
  const eligibleTiers = vip.tiers.filter(
    (tier) => tier.monthlyPrice * 12 <= spend
  );
  return eligibleTiers.length > 0
    ? eligibleTiers.reduce((best, current) =>
        current.monthlyPrice > best.monthlyPrice ? current : best
      )
    : null;
}

function AnimatedDollars({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(value);
  const previousRef = useRef(value);

  useEffect(() => {
    const start = previousRef.current;
    previousRef.current = value;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || start === value) {
      setDisplayValue(value);
      return;
    }

    const controls = animate(start, value, {
      duration: 0.3,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });

    return () => {
      controls.stop();
    };
  }, [value]);

  return (
    <span className="tabular-nums">${displayValue.toLocaleString('en-US')}</span>
  );
}

interface VipSavingsEstimatorProps {
  onClosestTierChange?: (tier: VipTier | null) => void;
}

export function VipSavingsEstimator({
  onClosestTierChange,
}: VipSavingsEstimatorProps) {
  const { min, max, step, defaultSpend } = vipCopy.estimator;
  const [spend, setSpend] = useState<number>(defaultSpend);
  const [inputText, setInputText] = useState<string>(String(defaultSpend));
  const trackedRef = useRef(false);

  const closestFitTier = getClosestFitVipTier(spend);

  useEffect(() => {
    onClosestTierChange?.(closestFitTier);
  }, [closestFitTier, onClosestTierChange]);

  const markEstimatorUsed = () => {
    if (!trackedRef.current) {
      trackedRef.current = true;
      trackEvent('vip_estimator_used');
    }
  };

  const handleSliderChange = (nextValue: number) => {
    markEstimatorUsed();
    setSpend(nextValue);
    setInputText(String(nextValue));
  };

  const handleNumberChange = (raw: string) => {
    markEstimatorUsed();
    setInputText(raw);
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.min(max, Math.max(min, parsed));
      setSpend(clamped);
    }
  };

  const handleNumberBlur = () => {
    const parsed = Number(inputText);
    if (Number.isNaN(parsed) || inputText.trim() === '') {
      setSpend(min);
      setInputText(String(min));
      return;
    }
    const clamped = Math.min(max, Math.max(min, Math.round(parsed / step) * step));
    setSpend(clamped);
    setInputText(String(clamped));
  };

  return (
    <div className="rounded-[16px] border border-ink/10 bg-pearl p-6 sm:p-8">
      <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
        {vipCopy.estimator.heading}
      </h2>

      {/* Synced range slider + number input */}
      <div className="mt-6 max-w-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <label
            htmlFor="vip-annual-spend-number"
            className="text-[17px] font-medium text-ink"
          >
            {vipCopy.estimator.inputLabel}
          </label>
          <div className="flex items-center gap-1.5 rounded-[16px] border border-ink/15 bg-mist px-4">
            <span aria-hidden="true" className="text-[18px] font-semibold text-tide">
              $
            </span>
            <input
              id="vip-annual-spend-number"
              type="number"
              min={min}
              max={max}
              step={step}
              value={inputText}
              onChange={(e) => handleNumberChange(e.target.value)}
              onBlur={handleNumberBlur}
              className="h-[48px] w-28 bg-transparent text-[18px] font-semibold tabular-nums text-ink"
            />
          </div>
        </div>

        <div>
          <input
            aria-label={vipCopy.estimator.inputLabel}
            type="range"
            min={min}
            max={max}
            step={step}
            value={spend}
            onChange={(e) => handleSliderChange(Number(e.target.value))}
            className="h-3 w-full cursor-pointer accent-tide"
          />
          <div className="mt-1.5 flex justify-between text-[14px] tabular-nums text-ink/70">
            <span>${min.toLocaleString('en-US')}</span>
            <span>${max.toLocaleString('en-US')}</span>
          </div>
        </div>
      </div>

      {/* Tier savings breakdown */}
      <div className="mt-8 grid items-stretch gap-4 lg:grid-cols-3">
        {vip.tiers.map((tier) => {
          const isClosest = closestFitTier?.name === tier.name;
          const estimatedSavings = Math.round(spend * tier.savingsRate);
          const annualMembership = tier.monthlyPrice * 12;

          return (
            <div
              key={tier.name}
              className={`flex h-full flex-col justify-between rounded-[16px] border p-6 transition-colors duration-150 ${
                isClosest
                  ? 'border-tide bg-seaglass/35'
                  : 'border-ink/10 bg-mist'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif text-[22px] font-medium text-ink">
                    {tier.name}
                  </h3>
                  <span className="text-[14px] font-medium tabular-nums text-tide">
                    {tier.saveLabel}
                  </span>
                </div>

                <p className="mt-1 text-[14px] tabular-nums text-ink/75">
                  {tier.priceMonthly} (${annualMembership.toLocaleString('en-US')}/year banked)
                </p>

                <p className="mt-5 text-[18px] font-semibold text-ink">
                  Estimated savings:{' '}
                  <span className="text-tide">
                    <AnimatedDollars value={estimatedSavings} /> a year
                  </span>
                </p>
              </div>

              {isClosest && (
                <p className="mt-4 border-t border-tide/25 pt-3 text-[14px] font-semibold text-ink">
                  {vipCopy.estimator.closestFitLabel}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Message when entered spend is below the smallest annual plan */}
      {closestFitTier === null && (
        <p
          role="status"
          aria-live="polite"
          className="mt-6 max-w-[62ch] rounded-[16px] border border-ink/10 bg-mist px-5 py-4 text-[16px] text-ink"
        >
          {vipCopy.estimator.belowSmallestNote}
        </p>
      )}

      <p className="mt-6 max-w-[62ch] text-[14px] leading-[1.6] text-ink/75">
        {vipCopy.estimator.disclaimer}
      </p>
    </div>
  );
}
