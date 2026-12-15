interface ClinicPhotoPlaceholderProps {
  /** Demo placeholder context label (e.g., "Dr. Suponya portrait (demo placeholder)") */
  label: string;
  aspectClass?: string;
  radiusClass?: string;
}

/**
 * Clearly marked demo placeholder box for authentic clinic photography
 * (Dr. Suponya's portrait and real clinic interior photos).
 */
export function ClinicPhotoPlaceholder({
  label,
  aspectClass = 'aspect-[4/5]',
  radiusClass = 'rounded-[28px]',
}: ClinicPhotoPlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={`${label}. Real photo from the clinic goes here.`}
      className={`relative flex ${aspectClass} w-full flex-col items-center justify-center overflow-hidden ${radiusClass} border border-ink/10 bg-seaglass p-6 text-center text-ink`}
    >
      {/* Simple line-drawn camera icon */}
      <svg
        aria-hidden="true"
        width={40}
        height={40}
        viewBox="0 0 40 40"
        fill="none"
        className="mb-4 h-10 w-10 text-ink"
      >
        <path
          d="M6.5 14.5C6.5 12.8431 7.84315 11.5 9.5 11.5H13.2L15.1 8.5C15.56 7.77 16.36 7.33 17.22 7.33H22.78C23.64 7.33 24.44 7.77 24.9 8.5L26.8 11.5H30.5C32.1569 11.5 33.5 12.8431 33.5 14.5V29.5C33.5 31.1569 32.1569 32.5 30.5 32.5H9.5C7.84315 32.5 6.5 31.1569 6.5 29.5V14.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="20"
          cy="21.5"
          r="5.5"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>

      <p className="font-serif text-[20px] font-medium leading-snug text-ink">
        Real photo from the clinic goes here
      </p>
      <p className="mt-1.5 max-w-[28ch] text-[14px] leading-snug text-ink/80">
        {label}
      </p>
    </div>
  );
}
