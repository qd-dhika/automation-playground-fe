import { useQuery } from '@tanstack/react-query';
import { fetchCategories, fetchProducts } from '../api/products';
import { ProductCard } from '../components/ProductCard';
import { Pagination } from '../components/Pagination';
import { Spinner } from '../components/Spinner';
import { EmptyState } from '../components/EmptyState';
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

  return (
    <div data-testid="home-page">
      <h1 className="page-title mb-5">Products</h1>

      <div className="card mb-8 flex flex-wrap gap-3 p-4">
        <select data-testid="category-filter" aria-label="Category" value={categoryId} onChange={(e) => setFilters({ categoryId: e.target.value })} className="input w-auto!">
          <option value="">All Categories</option>
          {categories?.map((cat) => (
            <option key={cat.id} value={cat.id} data-testid={`category-option-${cat.id}`}>{cat.name}</option>
          ))}
        </select>

        <select data-testid="sort-select" aria-label="Sort by" value={sort} onChange={(e) => setFilters({ sort: e.target.value as Sort })} className="input w-auto!">
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {isLoading && <Spinner />}
      {isError && <p data-testid="error-message" className="alert-error text-center">Failed to load products.</p>}
      {data && data.data.length === 0 && <EmptyState testId="empty-state" title="No products found." />}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
