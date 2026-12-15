interface IllustrativeImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  eager?: boolean;
  className?: string;
  imgClassName?: string;
  captionClassName?: string;
}

/**
 * Renders a generated editorial image with explicit dimensions, async decoding,
 * lazy loading by default (except hero), and the required "Illustrative image"
 * caption on a stone pill in the bottom-left corner.
 */
export function IllustrativeImage({
  src,
  alt,
  width,
  height,
  eager = false,
  className = '',
  imgClassName = 'h-full w-full object-cover',
  captionClassName = 'bottom-3 left-3',
}: IllustrativeImageProps) {
  return (
    <figure className={`relative overflow-hidden bg-stone ${className}`}>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        decoding="async"
        loading={eager ? undefined : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        referrerPolicy="no-referrer"
        className={imgClassName}
      />
      <figcaption
        className={`pointer-events-none absolute z-10 rounded-full bg-stone/92 px-3 py-1 font-sans text-[12px] leading-none text-forest ${captionClassName}`}
      >
        Illustrative image
      </figcaption>
    </figure>
  );
}
