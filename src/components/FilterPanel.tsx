import { useState, type InputHTMLAttributes } from 'react';
import type { Category } from '../api/products';
import { toPrice, type ProductFilters } from '../lib/useProductFilters';

interface Props {
  categories: Category[];
  filters: ProductFilters;
  onChange: (change: Partial<ProductFilters>) => void;
  onToggleCategory: (categoryId: string) => void;
}

const check = 'flex min-w-0 cursor-pointer items-center gap-2 text-sm';

// The router applies a new address as a transition, so a box bound straight to it would
// snap back for a moment after the click and automation tools report the click as lost
function Checkbox({ checked, onCheck, ...props }: InputHTMLAttributes<HTMLInputElement> & { checked: boolean; onCheck: (checked: boolean) => void }) {
  const [shown, setShown] = useState(checked);
  const [applied, setApplied] = useState(checked);
  if (applied !== checked) {
    setApplied(checked);
    setShown(checked);
  }
  return (
    <input
      {...props}
      type="checkbox"
      checked={shown}
      onChange={(e) => { setShown(e.target.checked); onCheck(e.target.checked); }}
      className="h-4 w-4 shrink-0 accent-primary"
    />
  );
}

export function FilterPanel({ categories, filters, onChange, onToggleCategory }: Props) {
  const { categoryIds, min, max, inStock, minRating } = filters;

  function applyPrice(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = e.currentTarget.elements;
    const [low, high] = ['min', 'max'].map((name) => {
      const input = fields.namedItem(name) as HTMLInputElement;
      const price = toPrice(input.value);
      // What was ignored is cleared, so the boxes show what is really applied
      input.value = price === undefined ? '' : String(price);
      return price;
    });
    onChange({ min: low, max: high });
  }

  return (
    <div className="card mb-4 flex flex-col gap-3 p-3 sm:px-4">
      <div data-testid="category-filter" role="group" aria-label="Category" className="flex flex-wrap gap-x-5 gap-y-2">
        {categories.map((cat) => (
          <label key={cat.id} className={check}>
            <Checkbox data-testid={`category-option-${cat.id}`} checked={categoryIds.includes(cat.id)} onCheck={() => onToggleCategory(cat.id)} />
            {cat.name}
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-3">
        {/* Remounting on new values keeps the boxes in step with the address bar */}
        <form key={`${min}-${max}`} onSubmit={applyPrice} className="flex items-center gap-2">
          <span className="text-sm text-muted">Price</span>
          <input name="min" type="text" inputMode="decimal" data-testid="price-min" aria-label="Minimum price" placeholder="Min" defaultValue={min ?? ''} className="input w-20! py-1.5!" />
          <span aria-hidden="true" className="text-muted">–</span>
          <input name="max" type="text" inputMode="decimal" data-testid="price-max" aria-label="Maximum price" placeholder="Max" defaultValue={max ?? ''} className="input w-20! py-1.5!" />
          <button type="submit" data-testid="price-apply" className="btn-soft py-1.5!">Apply</button>
        </form>
        <label className={check}>
          <span className="text-sm text-muted">Minimum rating</span>
          <select
            data-testid="rating-filter"
            value={minRating ?? ''}
            onChange={(e) => onChange({ minRating: e.target.value ? Number(e.target.value) : undefined })}
            className="input w-auto! py-1.5!"
          >
            <option value="">Any rating</option>
            {[4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}+ stars</option>)}
            <option value="5">5 stars</option>
          </select>
        </label>
        <label className={check}>
          <Checkbox data-testid="in-stock-only" checked={inStock} onCheck={(on) => onChange({ inStock: on })} />
          In stock only
        </label>
        <button
          type="button"
          data-testid="filters-reset"
          onClick={() => onChange({ categoryIds: [], min: undefined, max: undefined, inStock: false, minRating: undefined })}
          className="text-sm font-semibold text-primary hover:underline sm:ml-auto"
        >
          Reset filters
        </button>
      </div>
    </div>
  );
}
