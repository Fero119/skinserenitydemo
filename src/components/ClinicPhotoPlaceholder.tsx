import { Camera } from 'lucide-react';

interface ClinicPhotoPlaceholderProps {
  ariaLabel: string;
  subtitle?: string;
  className?: string;
}

/**
 * Restyled placeholder for authentic clinic & provider photos:
 * linen background, line-drawn forest camera icon, and honest label.
 */
export function ClinicPhotoPlaceholder({
  ariaLabel,
  subtitle = '(demo placeholder)',
  className = 'aspect-[4/3]',
}: ClinicPhotoPlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className={`flex w-full flex-col items-center justify-center border border-forest/20 bg-linen px-6 py-8 text-center text-forest ${className}`}
    >
      <Camera
        className="h-8 w-8 stroke-[1.35] text-forest"
        aria-hidden="true"
      />
      <p className="mt-3 font-serif text-[18px] leading-snug text-forest">
        Real photo from the clinic goes here
      </p>
      <p className="mt-1 font-sans text-[13px] text-forest">{subtitle}</p>
    </div>
  );
}
