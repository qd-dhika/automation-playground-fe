import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-900/5 bg-white py-6 text-center text-sm text-slate-500">
        ShopPlayground · A demo store for automation testing
      </footer>
    </div>
  );
}
