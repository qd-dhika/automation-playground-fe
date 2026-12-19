import { useQuery } from '@tanstack/react-query';
import { fetchCategories, fetchProducts } from '../api/products';
import { ProductCard } from '../components/ProductCard';
import { Pagination } from '../components/Pagination';
import { Spinner } from '../components/Spinner';
import { EmptyState } from '../components/EmptyState';
import { CategoryTiles } from '../components/CategoryTiles';
import { FilterPanel } from '../components/FilterPanel';
import { PromoStrip } from '../components/PromoStrip';
import { categoryStyle } from '../lib/categoryStyle';
import { useProductFilters, type Sort } from '../lib/useProductFilters';

export function Home() {
  const { setFilters, ...filters } = useProductFilters();
  const { search, min, max, inStock, minRating, sort, page } = filters;

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });
  // An old or hand-typed category id would list nothing, so it is ignored
  const categoryIds = categories ? filters.categoryIds.filter((id) => categories.some((cat) => cat.id === id)) : filters.categoryIds;

  const params = { search, categoryId: categoryIds.join(',') || undefined, minPrice: min, maxPrice: max, inStock: inStock || undefined, minRating, sort, page };
  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', params],
    queryFn: () => fetchProducts({ ...params, limit: 8 }),
  });

  const toggleCategory = (id: string) =>
    setFilters({ categoryIds: categoryIds.includes(id) ? categoryIds.filter((other) => other !== id) : [...categoryIds, id] });
  // The heading takes a category's name and colour only when it is the only one chosen
  const selected = categoryIds.length === 1 ? categories?.find((cat) => cat.id === categoryIds[0]) : undefined;

  return (
    <div data-testid="home-page">
      <PromoStrip />
      {categories && <CategoryTiles categories={categories} selected={categoryIds} onToggle={toggleCategory} />}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className={`page-title ${selected ? 'rounded-xl px-3 py-1' : ''}`} style={selected && categoryStyle(selected.name)}>
          {selected?.name ?? 'Products'}
        </h1>
        <select data-testid="sort-select" aria-label="Sort by" value={sort} onChange={(e) => setFilters({ sort: e.target.value as Sort })} className="input w-auto! py-2!">
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name_asc">Name: A to Z</option>
          <option value="name_desc">Name: Z to A</option>
          <option value="rating">Rating</option>
        </select>
      </div>

      <FilterPanel categories={categories ?? []} filters={{ ...filters, categoryIds }} onChange={setFilters} onToggleCategory={toggleCategory} />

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
            ratingAverage={product.ratingAverage}
            reviewCount={product.reviewCount}
          />
        ))}
      </div>

      {data && <Pagination currentPage={page} totalPages={data.meta.totalPages} onPageChange={(next) => setFilters({ page: next })} />}
    </div>
  );
}
