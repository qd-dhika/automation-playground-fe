import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchCategories, fetchProducts } from '../api/products';
import { ProductCard } from '../components/ProductCard';
import { Pagination } from '../components/Pagination';
import { Spinner } from '../components/Spinner';
import { EmptyState } from '../components/EmptyState';

const HERO = [
  ['wireless-headphones', 'Wireless headphones', 'translate-y-4 -rotate-6'],
  ['running-shoes', 'Running shoes', '-translate-y-4 rotate-3'],
  ['coffee-maker', 'Coffee maker', 'translate-y-6 -rotate-2'],
];

export function Home() {
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', { search, categoryId, sort, page }],
    queryFn: () => fetchProducts({ search, categoryId, sort, page, limit: 8 }),
  });

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  }

  return (
    <div data-testid="home-page">
      <section className="mb-8 grid items-center gap-8 overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 via-violet-600 to-fuchsia-500 px-8 py-10 text-white md:grid-cols-2 md:px-12">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-100">New season picks</p>
          <h2 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">Everything you need, in one place.</h2>
          <p className="mt-4 max-w-md text-indigo-100">Gadgets, outfits, books and home essentials picked for everyday life.</p>
        </div>
        <div className="hidden justify-end gap-4 md:flex">
          {HERO.map(([slug, label, tilt]) => (
            <img key={slug} src={`/products/${slug}.svg`} alt={label} className={`aspect-square w-1/3 max-w-44 rounded-3xl shadow-2xl ${tilt}`} />
          ))}
        </div>
      </section>

      <h1 className="page-title mb-5">Products</h1>

      <div className="card mb-8 flex flex-wrap gap-3 p-4">
        <form onSubmit={handleSearch} data-testid="search-form" className="flex min-w-60 flex-1 gap-2">
          <input type="text" data-testid="search-input" aria-label="Search products" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search products..." className="input" />
          <button type="submit" data-testid="search-btn" className="btn-primary">Search</button>
        </form>

        <select data-testid="category-filter" aria-label="Category" value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }} className="input w-auto!">
          <option value="">All Categories</option>
          {categories?.map((cat) => (
            <option key={cat.id} value={cat.id} data-testid={`category-option-${cat.id}`}>{cat.name}</option>
          ))}
        </select>

        <select data-testid="sort-select" aria-label="Sort by" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="input w-auto!">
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

      {data && <Pagination currentPage={page} totalPages={data.meta.totalPages} onPageChange={setPage} />}
    </div>
  );
}
