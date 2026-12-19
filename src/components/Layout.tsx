import { Link, Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { SimulationBanner } from './SimulationBanner';

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <SimulationBanner />
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:py-6">
        <Outlet />
      </main>
      <footer data-testid="footer" className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-4 text-sm text-muted">
          <span className="font-semibold text-ink">ShopPlayground</span>
          <span>A demo store for automation testing</span>
          <span data-testid="app-version" className="font-mono text-xs">
            v{__APP_VERSION__}{__APP_COMMIT__ && ` (${__APP_COMMIT__})`}
          </span>
          <span className="flex gap-4">
            <Link to="/guide" data-testid="panduan-link" className="font-medium text-primary hover:underline">Practice guide</Link>
            <Link to="/lab" data-testid="lab-footer-link" className="font-medium text-primary hover:underline">Lab</Link>
            <a href="/api/docs/" target="_blank" rel="noreferrer" data-testid="api-docs-link" className="font-medium text-primary hover:underline">API docs</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
