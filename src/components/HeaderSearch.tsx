import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

export function HeaderSearch() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const current = pathname === '/' ? (params.get('q') ?? '') : '';

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const term = String(new FormData(e.currentTarget).get('q') ?? '').trim();
    // On home the chosen category and sort stay; from anywhere else only the term is used
    const next = new URLSearchParams(pathname === '/' ? params : undefined);
    next.delete('page');
    if (term) next.set('q', term);
    else next.delete('q');
    navigate({ pathname: '/', search: next.toString() });
  }

  return (
    // Remounting on a new term keeps the box in step with the address bar
    <form key={current} onSubmit={handleSearch} data-testid="search-form" role="search" className="order-last flex w-full gap-2 md:order-none md:w-auto md:flex-1">
      <input name="q" type="text" data-testid="search-input" aria-label="Search products" defaultValue={current} placeholder="Search products..." className="input min-w-0" />
      <button type="submit" data-testid="search-btn" className="btn-primary shrink-0">Search</button>
    </form>
  );
}
