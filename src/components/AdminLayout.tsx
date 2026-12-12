import { Outlet, Link, useNavigate } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { useAuthStore } from '../store/auth';
import { logout } from '../api/auth';

export function AdminLayout() {
  const { refreshToken, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  async function handleLogout() {
    if (refreshToken) await logout(refreshToken).catch(() => {});
    clearAuth();
    navigate('/login');
  }

  return (
    <div data-testid="admin-layout" className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-900/5 bg-white px-6 py-3">
          <Link to="/" data-testid="admin-header-store-link" className="text-sm font-medium text-slate-600 hover:text-primary">&#8592; Back to Store</Link>
          <button onClick={handleLogout} data-testid="admin-logout-btn" className="text-sm font-medium text-rose-600 hover:underline">Logout</button>
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
