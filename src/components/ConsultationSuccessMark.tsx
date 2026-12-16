import { useId } from 'react';
import { motion } from 'motion/react';

interface ConsultationSuccessMarkProps {
  prefersReducedMotion: boolean;
}

// Both paths share the exact same 4-cubic-Bezier command structure (M C C C C Z)
// centered around (90, 90) so Motion interpolates the morph smoothly.
const DROP_PATH =
  'M 90 60 C 94.5 72 109 82.5 109 95 C 109 105.5 100.5 114 90 114 C 79.5 114 71 105.5 71 95 C 71 82.5 85.5 72 90 60 Z';

const CIRCLE_PATH =
  'M 90 62 C 105.464 62 118 74.536 118 90 C 118 105.464 105.464 118 90 118 C 74.536 118 62 105.464 62 90 C 62 74.536 74.536 62 90 62 Z';

const TICK_PATH = 'M 77.5 90.5 L 86 99 L 103 81.5';

// Choreography timeline (seconds)
export const DROP_LAND_TIME = 0.42;
export const MORPH_TICK_DURATION = 0.7;
export const TEXT_FADE_DELAY = DROP_LAND_TIME + MORPH_TICK_DURATION; // 1.12s

const LIQUID_EASE = [0.2, 0.7, 0.2, 1] as const;

export function ConsultationSuccessMark({
  prefersReducedMotion,
}: ConsultationSuccessMarkProps) {
  const uid = useId();
  const glassGradientId = `drop-glass-${uid}`;
  const highlightGradientId = `drop-highlight-${uid}`;
  const causticGradientId = `drop-caustic-${uid}`;

  if (prefersReducedMotion) {
    return (
      <div
        className="relative mx-auto flex h-24 w-40 items-center justify-center"
        data-success-mark="reduced"
      >
        <svg
          viewBox="0 0 180 180"
          className="h-40 w-40 overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          <path
            d={CIRCLE_PATH}
            fill="#EAEAE4"
            stroke="#47574C"
            strokeOpacity={0.28}
            strokeWidth={1.5}
          />
          <path
            d={TICK_PATH}
            stroke="#47574C"
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      className="relative mx-auto flex h-24 w-40 items-center justify-center overflow-visible"
      data-success-mark="animated"
    >
      <svg
        viewBox="0 0 180 180"
        className="h-40 w-40 overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient
            id={glassGradientId}
            cx="36%"
            cy="30%"
            r="72%"
            fx="34%"
            fy="24%"
          >
            <stop offset="0%" stopColor="#F4F8F5" stopOpacity="0.98" />
            <stop offset="32%" stopColor="#D4E3DA" stopOpacity="0.95" />
            <stop offset="72%" stopColor="#A4B7AB" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#72887B" stopOpacity="0.9" />
          </radialGradient>

          <linearGradient
            id={highlightGradientId}
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.18" />
          </linearGradient>

          <radialGradient id={causticGradientId} cx="50%" cy="84%" r="42%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Two thin sage rings rippling outward on landing (1.2s each) */}
        {[0, 0.22].map((stagger, index) => (
          <motion.circle
            key={index}
            cx={90}
            cy={90}
            r={28}
            fill="none"
            stroke="#A4B7AB"
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
            className="origin-center [transform-box:fill-box]"
            data-success-ring={index + 1}
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 2.85, opacity: [0, 0.78, 0] }}
            transition={{
              delay: DROP_LAND_TIME + stagger,
              duration: 1.2,
              ease: [0.16, 0.72, 0.28, 1],
              opacity: {
                delay: DROP_LAND_TIME + stagger,
                duration: 1.2,
                times: [0, 0.14, 1],
                ease: 'easeOut',
              },
            }}
          />
        ))}

        {/* Falling sage glass drop that settles & morphs into the forest tick circle */}
        <motion.g
          className="origin-center [transform-box:fill-box]"
          data-success-drop
          initial={{ y: -136, opacity: 0, scaleX: 0.92, scaleY: 1.08 }}
          animate={{
            y: [ -136, 2, 0 ],
            opacity: [0, 1, 1],
            scaleX: [0.92, 1.06, 1],
            scaleY: [1.08, 0.94, 1],
          }}
          transition={{
            y: {
              duration: DROP_LAND_TIME + 0.1,
              times: [0, 0.82, 1],
              ease: [0.52, 0.04, 0.84, 0.36],
            },
            opacity: {
              duration: 0.16,
              times: [0, 0.7, 1],
              ease: 'easeOut',
            },
            scaleX: {
              duration: DROP_LAND_TIME + 0.18,
              times: [0, 0.74, 1],
              ease: LIQUID_EASE,
            },
            scaleY: {
              duration: DROP_LAND_TIME + 0.18,
              times: [0, 0.74, 1],
              ease: LIQUID_EASE,
            },
          }}
        >
          {/* Settled circle base (fades in as drop morphs to circle) */}
          <motion.path
            fill="#EAEAE4"
            stroke="#47574C"
            strokeOpacity={0.28}
            strokeWidth={1.5}
            initial={{ d: DROP_PATH, opacity: 0 }}
            animate={{ d: CIRCLE_PATH, opacity: 1 }}
            transition={{
              d: {
                delay: DROP_LAND_TIME,
                duration: 0.42,
                ease: LIQUID_EASE,
              },
              opacity: {
                delay: DROP_LAND_TIME + 0.06,
                duration: 0.34,
                ease: 'easeOut',
              },
            }}
          />

          {/* Translucent sage glass body (morphs with the base and dissolves into the badge) */}
          <motion.path
            fill={`url(#${glassGradientId})`}
            stroke="#47574C"
            strokeOpacity={0.22}
            strokeWidth={1.1}
            initial={{ d: DROP_PATH, opacity: 1 }}
            animate={{ d: CIRCLE_PATH, opacity: 0 }}
            transition={{
              d: {
                delay: DROP_LAND_TIME,
                duration: 0.42,
                ease: LIQUID_EASE,
              },
              opacity: {
                delay: DROP_LAND_TIME + 0.1,
                duration: 0.36,
                ease: 'easeOut',
              },
            }}
          />

          {/* Soft internal caustic glow & crisp white glass specular highlight */}
          <motion.g
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{
              delay: DROP_LAND_TIME + 0.04,
              duration: 0.28,
              ease: 'easeOut',
            }}
          >
            <ellipse
              cx={90}
              cy={102}
              rx={12}
              ry={7.5}
              fill={`url(#${causticGradientId})`}
            />
            <path
              d="M 85 75.5 C 80.5 82.5 78.6 89 79.4 95.5"
              stroke={`url(#${highlightGradientId})`}
              strokeWidth={3.1}
              strokeLinecap="round"
            />
            <ellipse
              cx={84}
              cy={77}
              rx={2.1}
              ry={3.4}
              transform="rotate(24 84 77)"
              fill="#FFFFFF"
              fillOpacity={0.88}
            />
          </motion.g>
        </motion.g>

        {/* Forest tick draws inside the morphed circle, finishing at DROP_LAND_TIME + 700ms */}
        <motion.path
          d={TICK_PATH}
          stroke="#47574C"
          strokeWidth={2.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          data-success-tick
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{
            pathLength: {
              delay: DROP_LAND_TIME + 0.28,
              duration: MORPH_TICK_DURATION - 0.28,
              ease: [0.22, 1, 0.36, 1],
            },
            opacity: {
              delay: DROP_LAND_TIME + 0.26,
              duration: 0.08,
            },
          }}
        />
      </svg>
    </div>
  );
}
