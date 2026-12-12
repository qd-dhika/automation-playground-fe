const FALLBACK = '/products/placeholder.svg';

interface Props { src?: string | null; alt: string; className?: string; testId?: string; }

/** Always renders a picture: missing or broken sources fall back to the placeholder. */
export function ProductImage({ src, alt, className = '', testId }: Props) {
  return (
    <img
      key={src || FALLBACK}
      src={src || FALLBACK}
      alt={alt}
      data-testid={testId}
      className={`object-cover ${className}`}
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.src.endsWith(FALLBACK)) img.src = FALLBACK;
      }}
    />
  );
}
