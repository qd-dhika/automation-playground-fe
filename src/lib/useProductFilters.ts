import { useSearchParams } from 'react-router-dom';

export const SORTS = ['newest', 'price_asc', 'price_desc', 'name_asc', 'name_desc', 'rating'] as const;
export type Sort = (typeof SORTS)[number];

export interface ProductFilters {
  search: string;
  categoryIds: string[];
  min?: number;
  max?: number;
  inStock: boolean;
  /** Only products rated at least this many stars (1 to 5) */
  minRating?: number;
  sort: Sort;
  page: number;
}

/** A typed or linked price: only a number of 0 or more counts */
export function toPrice(value: string | null): number | undefined {
  const price = value?.trim() ? Number(value) : NaN;
  return Number.isFinite(price) && price >= 0 ? price : undefined;
}

/** A linked minimum rating: only a whole number from 1 to 5 counts */
export function toRating(value: string | null): number | undefined {
  return value && /^[1-5]$/.test(value) ? Number(value) : undefined;
}

/** The home page filters, kept in the address bar so Back, reload and shared links work. */
export function useProductFilters() {
  const [params, setParams] = useSearchParams();

  const sort = params.get('sort') as Sort;
  const page = Number(params.get('page'));
  const filters: ProductFilters = {
    search: params.get('q') ?? '',
    categoryIds: [...new Set((params.get('category') ?? '').split(',').filter(Boolean))],
    min: toPrice(params.get('min')),
    max: toPrice(params.get('max')),
    inStock: params.get('stock') === '1',
    minRating: toRating(params.get('rating')),
    sort: SORTS.includes(sort) ? sort : 'newest',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };

  function setFilters(change: Partial<ProductFilters>) {
    // Changing what is listed starts again from the first page
    const next = { ...filters, page: 1, ...change };
    const query = new URLSearchParams();
    if (next.search) query.set('q', next.search);
    if (next.categoryIds.length) query.set('category', next.categoryIds.join(','));
    if (next.min !== undefined) query.set('min', String(next.min));
    if (next.max !== undefined) query.set('max', String(next.max));
    if (next.inStock) query.set('stock', '1');
    if (next.minRating !== undefined) query.set('rating', String(next.minRating));
    if (next.sort !== 'newest') query.set('sort', next.sort);
    if (next.page > 1) query.set('page', String(next.page));
    // Applying the same filters again adds no extra step for Back
    setParams(query, { replace: query.toString() === params.toString() });
  }

  return { ...filters, setFilters };
}
