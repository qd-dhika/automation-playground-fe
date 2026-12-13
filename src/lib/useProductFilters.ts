import { useSearchParams } from 'react-router-dom';

export const SORTS = ['newest', 'price_asc', 'price_desc'] as const;
export type Sort = (typeof SORTS)[number];

export interface ProductFilters {
  search: string;
  categoryId: string;
  sort: Sort;
  page: number;
}

/** The home page filters, kept in the address bar so Back, reload and shared links work. */
export function useProductFilters() {
  const [params, setParams] = useSearchParams();

  const sort = params.get('sort') as Sort;
  const page = Number(params.get('page'));
  const filters: ProductFilters = {
    search: params.get('q') ?? '',
    categoryId: params.get('category') ?? '',
    sort: SORTS.includes(sort) ? sort : 'newest',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };

  function setFilters(change: Partial<ProductFilters>) {
    // Changing what is listed starts again from the first page
    const next = { ...filters, page: 1, ...change };
    const query: Record<string, string> = {};
    if (next.search) query.q = next.search;
    if (next.categoryId) query.category = next.categoryId;
    if (next.sort !== 'newest') query.sort = next.sort;
    if (next.page > 1) query.page = String(next.page);
    setParams(query);
  }

  return { ...filters, setFilters };
}
