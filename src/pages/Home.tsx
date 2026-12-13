import { useQuery } from '@tanstack/react-query';
import { fetchCategories, fetchProducts } from '../api/products';
import { ProductCard } from '../components/ProductCard';
import { Pagination } from '../components/Pagination';
import { Spinner } from '../components/Spinner';
import { EmptyState } from '../components/EmptyState';
import { CategoryTiles } from '../components/CategoryTiles';
import { PromoStrip } from '../components/PromoStrip';
import { categoryStyle } from '../lib/categoryStyle';
import { useProductFilters, type Sort } from '../lib/useProductFilters';

export function Home() {
  const { search, categoryId: requested, sort, page, setFilters } = useProductFilters();

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });
  // An old or hand-typed category id would list nothing, so it is ignored
  const categoryId = categories && !categories.some((cat) => cat.id === requested) ? '' : requested;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', { search, categoryId, sort, page }],
    queryFn: () => fetchProducts({ search, categoryId, sort, page, limit: 8 }),
  });

  const selected = categories?.find((cat) => cat.id === categoryId);

  return (
    <div data-testid="home-page">
      <PromoStrip />
      {categories && <CategoryTiles categories={categories} selected={categoryId} onSelect={(id) => setFilters({ categoryId: id })} />}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className={`page-title ${selected ? 'rounded-xl px-3 py-1' : ''}`} style={selected && categoryStyle(selected.name)}>
          {selected?.name ?? 'Products'}
        </h1>
        <div className="flex flex-wrap gap-2">
          <select data-testid="category-filter" aria-label="Category" value={categoryId} onChange={(e) => setFilters({ categoryId: e.target.value })} className="input w-auto! py-2!">
            <option value="">All Categories</option>
            {categories?.map((cat) => (
              <option key={cat.id} value={cat.id} data-testid={`category-option-${cat.id}`}>{cat.name}</option>
            ))}
          </select>

          <select data-testid="sort-select" aria-label="Sort by" value={sort} onChange={(e) => setFilters({ sort: e.target.value as Sort })} className="input w-auto! py-2!">
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {isLoading && <Spinner />}
      {isError && <p data-testid="error-message" className="alert-error text-center">Failed to load products.</p>}
      {data && data.data.length === 0 && (
        <EmptyState testId="empty-state" title="No products found.">
          {page > 1 && (
            <button type="button" data-testid="first-page-btn" onClick={() => setFilters({ page: 1 })} className="btn-soft">
              Back to page 1
            </button>
          )}
        </EmptyState>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {data?.data.map((product) => (
          <ProductCard
            key={product.id}
            id={product.id}
            name={product.name}
            price={product.price}
            stock={product.stock}
            imageUrl={product.imageUrl}
            category={product.category.name}
          />
        ))}
      </div>

      {data && <Pagination currentPage={page} totalPages={data.meta.totalPages} onPageChange={(next) => setFilters({ page: next })} />}
    </div>
  );
}
