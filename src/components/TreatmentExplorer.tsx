import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  explorerAreas,
  navigation,
  treatments,
  treatmentsCopy,
  type TreatmentArea,
} from '../content/site';
import { useBooking } from '../context/BookingContext';
import { trackEvent } from '../lib/analytics';
import { TapButton } from './MotionPrimitives';

export function TreatmentExplorer() {
  const [selectedArea, setSelectedArea] = useState<TreatmentArea | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { openBookingChooser } = useBooking();
  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const faceAreas = explorerAreas.filter((area) => area.onFaceSvg);
  const bodyWellnessAreas = explorerAreas.filter((area) => !area.onFaceSvg);

  const handleSelectArea = (area: TreatmentArea) => {
    setSelectedArea(area);
    trackEvent('treatment_explorer_select', { area });
  };

  const handleRadioKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % explorerAreas.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + explorerAreas.length) % explorerAreas.length;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetArea = explorerAreas[nextIndex];
      handleSelectArea(targetArea.id);
      radioRefs.current[nextIndex]?.focus();
    }
  };

  const activeMeta = selectedArea
    ? explorerAreas.find((a) => a.id === selectedArea) ?? null
    : null;

  const matchingTreatments = selectedArea
    ? treatments.filter((item) => item.areas.includes(selectedArea))
    : [];

  return (
    <div className="space-y-6">
      {/* Accessible 8-area radiogroup chip row for keyboard and screen-reader users */}
      <div
        role="radiogroup"
        aria-label="Choose a treatment area"
        className="flex flex-wrap gap-2"
      >
        {explorerAreas.map((area, index) => {
          const isSelected = selectedArea === area.id;
          return (
            <button
              key={area.id}
              ref={(el) => {
                radioRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={
                selectedArea === null ? (index === 0 ? 0 : -1) : isSelected ? 0 : -1
              }
              onClick={() => handleSelectArea(area.id)}
              onKeyDown={(e) => handleRadioKeyDown(e, index)}
              className={`min-h-[44px] min-w-[44px] cursor-pointer rounded-[2px] border px-3.5 font-serif text-[14px] tracking-[0.04em] transition-colors duration-150 ${
                isSelected
                  ? 'border-sage bg-sage text-charcoal'
                  : 'border-linen bg-white text-forest hover:bg-stone'
              }`}
            >
              {area.label}
            </button>
          );
        })}
      </div>

      {/* Main Explorer Grid: SVG + Body/Wellness chips on left, animated results on right */}
      <div className="grid items-start gap-6 rounded-[2px] border border-linen bg-stone/45 p-5 sm:grid-cols-12 sm:p-6">
        {/* Left: Continuous single-line 3/4 face & shoulders SVG + Body & Whole-body wellness chips */}
        <div className="mx-auto flex w-full max-w-[270px] flex-col gap-3 sm:col-span-5">
          <div className="relative aspect-[3/4] w-full border border-linen bg-white">
            {/* One continuous smooth line, slight 3/4 angle, 1.5px forest stroke, gender-neutral */}
            <svg
              viewBox="0 0 240 320"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="h-full w-full"
            >
              <path
                d="M 28 292 C 36 254, 58 232, 86 218 C 97 212, 102 198, 98 178 C 86 164, 72 142, 72 106 C 72 62, 98 34, 134 36 C 166 38, 178 62, 174 88 C 172 100, 178 112, 182 122 C 184 128, 178 134, 171 136 C 172 144, 176 148, 172 154 C 168 159, 165 162, 168 167 C 170 173, 164 182, 152 184 C 138 186, 126 178, 118 168 C 122 186, 132 204, 150 214 C 180 230, 204 252, 212 292"
                stroke="#47574C"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Face area hotspots (44x44px buttons with aria-pressed and hover/focus label) */}
            {faceAreas.map((area) => {
              const isSelected = selectedArea === area.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={area.label}
                  onClick={() => handleSelectArea(area.id)}
                  style={{ left: `${area.x}%`, top: `${area.y}%` }}
                  className="hotspot-btn group absolute -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full"
                >
                  <span
                    aria-hidden="true"
                    className="hotspot-ripple absolute h-3.5 w-3.5 rounded-full border-[1.5px] border-sage bg-sage/35"
                  />
                  <span
                    className={`relative z-10 block h-3.5 w-3.5 rounded-full border border-forest transition-[transform,background-color,box-shadow] duration-200 motion-reduce:transition-none ${
                      isSelected
                        ? 'scale-110 bg-sage shadow-[0_0_0_7px_rgba(164,183,171,0.45)]'
                        : 'bg-white group-hover:bg-sage/75'
                    }`}
                  />
                  <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 -translate-x-1/2 whitespace-nowrap rounded-[2px] border border-forest/20 bg-white px-2.5 py-1 font-sans text-[12px] text-forest opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                    {area.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Two chips below the SVG: Body and Whole-body wellness */}
          <div className="grid grid-cols-1 gap-2">
            {bodyWellnessAreas.map((area) => {
              const isSelected = selectedArea === area.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectArea(area.id)}
                  className={`min-h-[44px] w-full cursor-pointer rounded-[2px] border px-4 font-serif text-[14px] tracking-[0.06em] uppercase transition-colors duration-150 ${
                    isSelected
                      ? 'border-sage bg-sage text-charcoal shadow-[0_0_0_4px_rgba(164,183,171,0.35)]'
                      : 'border-linen bg-white text-forest hover:bg-linen'
                  }`}
                >
                  {area.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Results panel with AnimatePresence + 50ms stagger */}
        <div className="sm:col-span-7">
          <AnimatePresence mode="wait">
            {!activeMeta ? (
              <motion.div
                key="empty"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                className="flex min-h-[280px] flex-col items-center justify-center rounded-[2px] border border-linen bg-white p-8 text-center"
              >
                <p className="font-serif text-[22px] font-normal text-forest">
                  {treatmentsCopy.explorerDefault}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={activeMeta.id}
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
                className="space-y-5"
              >
                <h3 className="font-serif text-[24px] font-normal text-forest">
                  Treatments we offer for {activeMeta.label}
                </h3>

                <ul className="divide-y divide-linen border border-linen bg-white">
                  {matchingTreatments.map((item, idx) => (
                    <motion.li
                      key={item.slug}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 12 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.24,
                        delay: prefersReducedMotion ? 0 : idx * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="p-4 sm:p-5"
                    >
                      <div className="flex flex-col gap-2">
                        <div>
                          <p className="font-serif text-[20px] font-normal text-forest">
                            {item.name}
                          </p>
                          <p className="font-sans text-[13px] text-forest/80">
                            {item.category}
                          </p>
                        </div>
                        <p className="text-[15px] leading-[1.65] text-charcoal/85">
                          {item.summary}
                        </p>
                        <div className="pt-1">
                          <Link
                            to={`/treatments/${item.categorySlug}/${item.slug}`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center font-serif text-[14px] tracking-[0.06em] uppercase text-forest underline decoration-forest/50 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                          >
                            Learn about {item.name}
                          </Link>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </ul>

                <p className="text-[14px] leading-relaxed text-charcoal/85">
                  {treatmentsCopy.explorerNote}
                </p>

                <div>
                  <TapButton
                    type="button"
                    onClick={() => openBookingChooser()}
                    className="btn-primary"
                  >
                    {navigation.ctaLabel}
                  </TapButton>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
