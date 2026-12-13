const FALLBACK = '/products/placeholder.svg';

// Artwork shipped in public/products, used when a seeded product has no imageUrl in the database
const BUNDLED = new Set([
  'air-fryer', 'bluetooth-speaker', 'clean-code', 'coffee-maker', 'cotton-t-shirt', 'denim-jacket',
  'mechanical-keyboard', 'running-shoes', 'the-pragmatic-programmer', 'usb-c-hub',
  'wireless-headphones', 'yoga-mat',
]);

function bundledArt(name: string) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return BUNDLED.has(slug) ? `/products/${slug}.svg` : FALLBACK;
}

interface Props { src?: string | null; alt: string; name?: string; className?: string; testId?: string; }

/** Always renders a picture: missing or broken sources fall back to the placeholder. */
export function ProductImage({ src, alt, name = alt, className = '', testId }: Props) {
  const source = src || bundledArt(name);
  return (
    <img
      key={source}
      src={source}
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
