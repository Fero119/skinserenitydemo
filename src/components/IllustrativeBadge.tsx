interface IllustrativeBadgeProps {
  className?: string;
}

/**
 * Small bottom-left mist pill required on every generated illustrative photograph
 * so visitors never mistake demo imagery for real clinic photographs.
 */
export function IllustrativeBadge({ className = 'bottom-3 left-3' }: IllustrativeBadgeProps) {
  return (
    <span
      className={`pointer-events-none absolute z-10 inline-flex items-center rounded-full border border-ink/10 bg-mist/92 px-3 py-1 text-[12px] font-medium leading-none text-ink backdrop-blur-xs ${className}`}
    >
      Illustrative image
    </span>
  );
}
