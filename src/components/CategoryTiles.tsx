import type { Category } from '../api/products';
import { categoryStyle } from '../lib/categoryStyle';
import { ProductImage } from './ProductImage';

// One product photo stands for each category; an unknown category gets the placeholder
const PHOTO: Record<string, string> = {
  Electronics: '/products/wireless-headphones.jpg',
  Clothing: '/products/denim-jacket.jpg',
  Books: '/products/clean-code.jpg',
  'Home & Kitchen': '/products/coffee-maker.jpg',
  Sports: '/products/yoga-mat.jpg',
};

interface Props {
  categories: Category[];
  selected: string;
  onSelect: (categoryId: string) => void;
}

export function CategoryTiles({ categories, selected, onSelect }: Props) {
  return (
    <div data-testid="category-tiles" className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
      {categories.map((cat) => {
        const style = categoryStyle(cat.name);
        const active = cat.id === selected;
        return (
          <button
            key={cat.id}
            type="button"
            data-testid={`category-tile-${cat.id}`}
            aria-pressed={active}
            onClick={() => onSelect(active ? '' : cat.id)}
            className="flex min-w-0 items-center gap-2.5 rounded-2xl border p-2 text-left text-sm font-semibold"
            style={{ ...style, borderColor: active ? style.color : 'transparent' }}
          >
            <ProductImage src={PHOTO[cat.name]} name="" alt="" className="h-10 w-10 shrink-0 rounded-lg sm:h-12 sm:w-12" />
            <span className="min-w-0 [overflow-wrap:anywhere]">{cat.name}</span>
          </button>
        );
      })}
    </div>
  );
}
