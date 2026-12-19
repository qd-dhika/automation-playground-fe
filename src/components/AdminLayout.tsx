import { Outlet, Link, useNavigate } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { useAuthStore } from '../store/auth';
import { logout } from '../api/auth';
import { SimulationBanner } from './SimulationBanner';

export function AdminLayout() {
  const { user, refreshToken, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  async function handleLogout() {
    if (refreshToken) await logout(refreshToken).catch(() => {});
    clearAuth();
    navigate('/login');
  }

  return (
    <div data-testid="admin-layout" className="flex min-h-screen flex-col bg-page md:flex-row">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <SimulationBanner />
        <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-2.5 md:px-6">
          <Link to="/" data-testid="admin-header-store-link" className="text-sm font-medium text-slate-600 hover:text-primary">&#8592; Back to Store</Link>
          <button onClick={handleLogout} data-testid="admin-logout-btn" className="text-sm font-medium text-[#8f2f2f] hover:underline">Logout</button>
        </header>
        <main className="flex-1 p-4 md:p-6">
          {user?.isDemo && (
            <p data-testid="demo-admin-banner" className="mb-4 rounded-xl bg-[#f8eecb] px-4 py-3 text-sm text-[#7a5a0a]">
              You are signed in as the demo admin. You can view everything, add products, edit or delete added products and
              change order status. Built-in products, users, image uploads and the data reset are read-only, and user emails
              are hidden.
            </p>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
