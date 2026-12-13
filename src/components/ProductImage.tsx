const FALLBACK = '/products/placeholder.svg';

// Photos shipped in public/products, used when a seeded product has no imageUrl in the database
const BUNDLED = new Set([
  'wireless-headphones', 'mechanical-keyboard', 'usb-c-hub', 'running-shoes',
  'yoga-mat', 'cotton-t-shirt', 'denim-jacket', 'clean-code',
  'the-pragmatic-programmer', 'coffee-maker', 'air-fryer', 'bluetooth-speaker',
  'smart-watch', 'wireless-mouse', 'portable-power-bank', 'instant-camera',
  'desk-lamp', 'hooded-sweatshirt', 'slim-chino-pants', 'canvas-sneakers',
  'leather-backpack', 'wool-beanie', 'the-quiet-garden', 'cooking-at-home',
  'cast-iron-skillet', 'ceramic-mug-set', 'electric-kettle', 'blender',
  'dumbbell-set', 'insulated-water-bottle', 'tennis-racket', 'football',
]);

function bundledArt(name: string) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return BUNDLED.has(slug) ? `/products/${slug}.jpg` : FALLBACK;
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
