import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { animate, createScope, stagger, svg } from 'animejs';
import {
  explorerAreas,
  getTreatmentsByArea,
  siteMedia,
  treatmentsCopy,
  type ExplorerArea,
  type TreatmentArea,
} from '../content/site';
import { useBooking } from '../context/BookingContext';
import { trackEvent } from '../lib/analytics';

interface ConnectorGeometry {
  width: number;
  height: number;
  pathD: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

const FACE_AREAS = explorerAreas.filter((area) => area.placement === 'face');
const CHIP_AREAS = explorerAreas.filter((area) => area.placement === 'chip');

interface TreatmentExplorerProps {
  headingLevel?: 2 | 3;
}

export function TreatmentExplorer({ headingLevel = 3 }: TreatmentExplorerProps) {
  const ResultsHeading = headingLevel === 2 ? 'h2' : 'h3';
  const ItemHeading = headingLevel === 2 ? 'h3' : 'h4';
  const { openBookingChooser } = useBooking();
  const [selectedArea, setSelectedArea] = useState<TreatmentArea | null>(null);
  const [hoveredArea, setHoveredArea] = useState<TreatmentArea | null>(null);
  const [connector, setConnector] = useState<ConnectorGeometry | null>(null);

  const gridRef = useRef<HTMLDivElement | null>(null);
  const illustrationRef = useRef<HTMLDivElement | null>(null);
  const hasPulsedRef = useRef(false);
  const resultsPanelRef = useRef<HTMLDivElement | null>(null);
  const connectorSvgRef = useRef<SVGSVGElement | null>(null);
  const connectorPathRef = useRef<SVGPathElement | null>(null);
  const visualButtonRefs = useRef<Partial<Record<TreatmentArea, HTMLButtonElement | null>>>({});
  const radioRefs = useRef<Partial<Record<TreatmentArea, HTMLButtonElement | null>>>({});

  const selectedAreaMeta: ExplorerArea | undefined = explorerAreas.find(
    (area) => area.id === selectedArea
  );
  const matchingTreatments = selectedArea
    ? getTreatmentsByArea(selectedArea)
    : [];

  const handleSelectArea = useCallback((area: TreatmentArea) => {
    setSelectedArea(area);
    trackEvent('treatment_explorer_select', { area });
  }, []);

  const handleRadioKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % explorerAreas.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + explorerAreas.length) % explorerAreas.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = explorerAreas.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetArea = explorerAreas[nextIndex];
      handleSelectArea(targetArea.id);
      radioRefs.current[targetArea.id]?.focus();
    }
  };

  // Compute connector line coordinates from active hotspot/chip to results panel on desktop
  const computeConnector = useCallback(() => {
    if (!selectedArea || !gridRef.current || !resultsPanelRef.current) {
      setConnector(null);
      return;
    }

    const sourceEl = visualButtonRefs.current[selectedArea];
    if (!sourceEl) {
      setConnector(null);
      return;
    }

    const gridRect = gridRef.current.getBoundingClientRect();
    const sourceRect = sourceEl.getBoundingClientRect();
    const panelRect = resultsPanelRef.current.getBoundingClientRect();

    // Only draw the horizontal connecting line when laid out side-by-side (desktop)
    const isSideBySide = panelRect.left > sourceRect.right + 16;
    if (!isSideBySide) {
      setConnector(null);
      return;
    }

    const startX = sourceRect.left + sourceRect.width / 2 - gridRect.left;
    const startY = sourceRect.top + sourceRect.height / 2 - gridRect.top;
    const endX = panelRect.left - gridRect.left;
    const clampedEndY = Math.max(
      panelRect.top - gridRect.top + 36,
      Math.min(startY, panelRect.bottom - gridRect.top - 36)
    );

    const midX = startX + (endX - startX) * 0.55;
    const pathD = `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${midX.toFixed(1)} ${startY.toFixed(1)}, ${midX.toFixed(1)} ${clampedEndY.toFixed(1)}, ${endX.toFixed(1)} ${clampedEndY.toFixed(1)}`;

    setConnector({
      width: gridRect.width,
      height: gridRect.height,
      pathD,
      startX,
      startY,
      endX,
      endY: clampedEndY,
    });
  }, [selectedArea]);

  useEffect(() => {
    computeConnector();
    window.addEventListener('resize', computeConnector);
    return () => window.removeEventListener('resize', computeConnector);
  }, [computeConnector]);

  // Animate drawn connector line with Anime.js v4 svg.createDrawable (600ms)
  useEffect(() => {
    if (!connector || !connectorSvgRef.current || !connectorPathRef.current) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const pathElement = connectorPathRef.current;

    const scope = createScope({ root: connectorSvgRef }).add(() => {
      animate(svg.createDrawable(pathElement), {
        draw: ['0 0', '0 1'],
        duration: 600,
        ease: 'outCubic',
      });
    });

    return () => {
      scope.revert();
    };
  }, [connector]);

  // Gently pulse face hotspots ONCE when TreatmentExplorer first scrolls into view
  useEffect(() => {
    const container = illustrationRef.current;
    if (!container || hasPulsedRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      hasPulsedRef.current = true;
      return;
    }

    let activeScope: ReturnType<typeof createScope> | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        const isIntersecting = entries.some((entry) => entry.isIntersecting);
        if (!isIntersecting || hasPulsedRef.current) return;

        hasPulsedRef.current = true;
        observer.disconnect();

        activeScope = createScope({ root: illustrationRef }).add(() => {
          animate('.explorer-hotspot-dot', {
            scale: [1, 1.15, 1],
            duration: 540,
            delay: stagger(60, { from: 'center' }),
            ease: 'inOutSine',
          });
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
      activeScope?.revert();
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-ink/10 bg-mist p-5 sm:p-8">
      {/* Decorative sea-glass texture behind the Treatment Explorer panel at 10% opacity */}
      <img
        src={siteMedia.textureSeaglass.src}
        alt=""
        aria-hidden="true"
        width={siteMedia.textureSeaglass.width}
        height={siteMedia.textureSeaglass.height}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-10"
      />

      <div className="relative space-y-6">
        {/* Accessible radiogroup list of all 8 areas for keyboard & screen-reader users */}
        <div
          role="radiogroup"
          aria-label={treatmentsCopy.explorer.radiogroupLabel}
          className="flex flex-wrap gap-2.5"
        >
          {explorerAreas.map((area, index) => {
            const isSelected = selectedArea === area.id;
            const isTabTarget =
              selectedArea === null ? index === 0 : isSelected;

            return (
              <button
                key={area.id}
                ref={(el) => {
                  radioRefs.current[area.id] = el;
                }}
                type="button"
                role="radio"
                aria-checked={isSelected}
                tabIndex={isTabTarget ? 0 : -1}
                onClick={() => handleSelectArea(area.id)}
                onKeyDown={(event) => handleRadioKeyDown(event, index)}
                className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border px-4 text-[15px] font-medium transition-colors duration-150 ${
                  isSelected
                    ? 'border-tide bg-seaglass text-ink'
                    : 'border-ink/15 bg-pearl text-ink hover:border-tide/60 hover:text-tide'
                }`}
              >
                {area.label}
              </button>
            );
          })}
        </div>

        {/* Main two-column explorer: illustration + chips on left, results panel on right */}
        <div
          ref={gridRef}
          className="relative grid gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-10"
        >
          {/* Drawn SVG line connecting active hotspot/chip to results panel (desktop) */}
          {connector && (
            <svg
              ref={connectorSvgRef}
              aria-hidden="true"
              width={connector.width}
              height={connector.height}
              viewBox={`0 0 ${connector.width} ${connector.height}`}
              className="pointer-events-none absolute inset-0 z-10 hidden overflow-visible lg:block"
              fill="none"
            >
              <path
                ref={connectorPathRef}
                d={connector.pathD}
                stroke="#2F5D62"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle
                cx={connector.endX}
                cy={connector.endY}
                r="3.5"
                fill="#2F5D62"
              />
            </svg>
          )}

          {/* Left (desktop) / top (mobile): Editorial three-quarter face-and-shoulders illustration + 2 non-face chips */}
          <div
            ref={illustrationRef}
            className="flex flex-col justify-between rounded-[16px] border border-ink/10 bg-pearl p-6 lg:col-span-5"
          >
            <div className="relative mx-auto w-full max-w-[300px]">
              {/* Smooth continuous-line three-quarter editorial face-and-shoulders illustration (1.5px tide stroke) */}
              <svg
                width={300}
                height={360}
                viewBox="0 0 300 360"
                role="img"
                aria-label={treatmentsCopy.explorer.illustrationLabel}
                className="block h-auto w-full select-none"
                fill="none"
              >
                {/* Soft seaglass ambient aura behind head */}
                <ellipse
                  cx="150"
                  cy="148"
                  rx="92"
                  ry="104"
                  fill="#A9CFC3"
                  fillOpacity="0.14"
                />

                {/* Primary continuous contour: nape, crown, three-quarter brow/cheek/chin, flowing smoothly down the neck & right shoulder */}
                <path
                  d="M 103 186 C 90 156, 88 118, 99 88 C 112 54, 140 40, 170 45 C 196 49, 211 72, 210 104 C 210 116, 206 124, 205 132 C 209 148, 205 168, 196 186 C 187 204, 173 219, 155 222 C 134 225, 114 209, 103 186"
                  stroke="#2F5D62"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Graceful continuous hair & temple sweep */}
                <path
                  d="M 111 84 C 131 66, 156 60, 182 67 C 195 71, 203 80, 207 92"
                  stroke="#2F5D62"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeOpacity="0.45"
                />

                {/* Subtle left ear arc */}
                <path
                  d="M 97 134 C 89 138, 89 156, 99 162"
                  stroke="#2F5D62"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />

                {/* Continuous editorial brow-to-nose single line (three-quarter perspective) */}
                <path
                  d="M 122 114 C 136 108, 151 109, 161 115 C 166 126, 172 146, 178 158 C 181 164, 176 170, 168 168 C 164 167, 162 165, 160 163"
                  stroke="#2F5D62"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Far-side brow arc */}
                <path
                  d="M 178 115 C 186 111, 195 112, 202 117"
                  stroke="#2F5D62"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />

                {/* Serene resting eyes (slightly foreshortened on right for three-quarter angle) */}
                <path
                  d="M 127 132 C 134 137, 146 137, 153 132"
                  stroke="#2F5D62"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 180 132 C 185 136, 193 136, 198 132"
                  stroke="#2F5D62"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />

                {/* Calm three-quarter lips */}
                <path
                  d="M 154 191 C 163 189, 172 190, 178 192 C 182 193, 186 191, 189 190"
                  stroke="#2F5D62"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 161 199 C 169 202, 178 201, 184 198"
                  stroke="#2F5D62"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeOpacity="0.65"
                />

                {/* Continuous neck-to-shoulder sweeps */}
                <path
                  d="M 116 207 C 117 236, 113 257, 99 274 C 73 288, 49 306, 30 334"
                  stroke="#2F5D62"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 174 214 C 173 239, 177 257, 191 273 C 217 287, 245 305, 268 334"
                  stroke="#2F5D62"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Delicate collarbone lines */}
                <path
                  d="M 94 294 C 114 298, 132 296, 144 289"
                  stroke="#2F5D62"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeOpacity="0.55"
                />
                <path
                  d="M 204 292 C 186 297, 168 295, 156 289"
                  stroke="#2F5D62"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeOpacity="0.55"
                />
              </svg>

              {/* 6 interactive face hotspots positioned directly over the SVG */}
              {FACE_AREAS.map((area) => {
                if (!area.hotspot) return null;
                const isSelected = selectedArea === area.id;
                const isLabelVisible = isSelected || hoveredArea === area.id;

                return (
                  <button
                    key={area.id}
                    ref={(el) => {
                      visualButtonRefs.current[area.id] = el;
                    }}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={area.label}
                    onClick={() => handleSelectArea(area.id)}
                    onMouseEnter={() => setHoveredArea(area.id)}
                    onMouseLeave={() =>
                      setHoveredArea((curr) => (curr === area.id ? null : curr))
                    }
                    onFocus={() => setHoveredArea(area.id)}
                    onBlur={() =>
                      setHoveredArea((curr) => (curr === area.id ? null : curr))
                    }
                    style={{
                      left: `${area.hotspot.xPct}%`,
                      top: `${area.hotspot.yPct}%`,
                    }}
                    className="group absolute z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full"
                  >
                    {/* Soft seaglass glow behind the selected hotspot */}
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute h-12 w-12 rounded-full bg-seaglass/75 blur-md"
                      />
                    )}

                    {/* Visual hotspot marker */}
                    <span
                      aria-hidden="true"
                      className={`explorer-hotspot-dot relative flex h-5 w-5 items-center justify-center rounded-full border-[1.5px] transition-[transform,background-color,border-color,box-shadow] duration-200 ${
                        isSelected
                          ? 'scale-125 border-tide bg-seaglass ring-4 ring-seaglass/45'
                          : 'border-tide bg-pearl group-hover:scale-110 group-hover:bg-seaglass/60'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected ? 'bg-ink' : 'bg-tide'
                        }`}
                      />
                    </span>

                    {/* Visible label on hover, focus, or active selection */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-ink/10 bg-ink px-3 py-1 text-[13px] font-medium text-mist shadow-[var(--shadow-floating)] transition-[opacity,transform] duration-150 ${
                        isLabelVisible
                          ? 'translate-y-0 opacity-100'
                          : 'translate-y-1 opacity-0'
                      }`}
                    >
                      {area.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Two pill chips below the illustration for non-face areas */}
            <div className="mt-6 flex flex-wrap justify-center gap-3 border-t border-ink/10 pt-5">
              {CHIP_AREAS.map((area) => {
                const isSelected = selectedArea === area.id;
                return (
                  <button
                    key={area.id}
                    ref={(el) => {
                      visualButtonRefs.current[area.id] = el;
                    }}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectArea(area.id)}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border px-5 text-[15px] font-medium transition-colors duration-150 ${
                      isSelected
                        ? 'border-tide bg-seaglass text-ink'
                        : 'border-tide/50 bg-mist text-tide hover:border-tide hover:bg-seaglass/35 hover:text-ink'
                    }`}
                  >
                    {area.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right (desktop) / bottom (mobile): Results panel */}
          <div
            ref={resultsPanelRef}
            aria-live="polite"
            className="flex flex-col justify-between rounded-[16px] border border-ink/10 bg-pearl p-6 lg:col-span-7"
          >
            <div>
              <AnimatePresence mode="wait">
                {selectedArea && selectedAreaMeta ? (
                  <motion.div
                    key={selectedArea}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <ResultsHeading className="font-serif text-[26px] font-medium leading-[1.2] text-ink sm:text-[28px]">
                      {treatmentsCopy.explorer.resultsHeadingPrefix}
                      {selectedAreaMeta.label.toLowerCase()}
                    </ResultsHeading>

                    <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
                      {matchingTreatments.map((item, idx) => (
                        <motion.li
                          key={item.slug}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.24,
                            delay: idx * 0.05,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="py-5"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <ItemHeading className="font-serif text-[22px] font-medium text-ink">
                              {item.name}
                            </ItemHeading>
                            <span className="text-[14px] text-tide">
                              {item.category}
                            </span>
                          </div>
                          <p className="mt-2 max-w-[62ch] text-[16px] leading-[1.6] text-ink/80">
                            {item.summary}
                          </p>
                          <div className="mt-2">
                            <Link
                              to={`/treatments/${item.categorySlug}/${item.slug}`}
                              className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                            >
                              {treatmentsCopy.explorer.learnAboutPrefix}
                              {item.name}
                            </Link>
                          </div>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    className="py-10 sm:py-14"
                  >
                    <p className="font-serif text-[24px] font-medium leading-[1.3] text-ink sm:text-[28px]">
                      {treatmentsCopy.explorer.emptyState}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Fixed clinical disclaimer note + primary CTA */}
            <div className="mt-8 border-t border-ink/10 pt-6">
              <p className="max-w-[62ch] text-[15px] leading-[1.6] text-ink/75">
                {treatmentsCopy.explorer.fixedNote}
              </p>
              <div className="mt-5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                  onClick={openBookingChooser}
                  className="inline-flex h-[52px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-rose px-6 text-[16px] font-semibold text-pearl transition-colors duration-200 hover:bg-rose-hover"
                >
                  {treatmentsCopy.explorer.ctaLabel}
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
