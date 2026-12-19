import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../store/auth';
import { logout } from '../api/auth';
import { fetchCart } from '../api/cart';
import { CategoryMenu } from './CategoryMenu';
import { HeaderSearch } from './HeaderSearch';

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-1 py-1.5 text-[13px] font-medium transition-colors sm:px-3 sm:py-2 sm:text-sm ${isActive ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-100 hover:text-ink'}`;

export function Navbar() {
  const { user, isAuthenticated, refreshToken, clearAuth } = useAuthStore();
  const navigate = useNavigate();
  const { data: cart } = useQuery({ queryKey: ['cart'], queryFn: fetchCart, enabled: isAuthenticated });
  const count = cart?.reduce((n, item) => n + item.quantity, 0) ?? 0;

  async function handleLogout() {
    if (refreshToken) await logout(refreshToken).catch(() => {});
    clearAuth();
    navigate('/login');
  }

  return (
    <nav data-testid="navbar" className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-3 py-2 sm:px-4 sm:py-3">
        <Link to="/" data-testid="navbar-logo" className="flex items-center gap-1.5 text-base font-bold tracking-tight sm:gap-2 sm:text-xl">
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          Shop<span className="-ml-2 text-primary">Playground</span>
        </Link>
        {/* Tighter on phones, so that the logo, Categories and Guide stay on one line at 360px */}
        <div className="flex items-center max-sm:[&_button]:px-1.5 max-sm:[&_button]:text-[13px]">
          <CategoryMenu />
          <NavLink to="/guide" data-testid="panduan-link" className={link}>Guide</NavLink>
          <NavLink to="/lab" data-testid="lab-link" className={link}>Lab</NavLink>
        </div>
        <HeaderSearch />
        <div className="flex w-full min-w-0 flex-wrap items-center sm:w-auto sm:gap-1">
          <NavLink to="/" end data-testid="navbar-home" className={link}>Products</NavLink>
          {isAuthenticated ? (
            <>
              <NavLink to="/cart" data-testid="navbar-cart" className={link}>
                Cart
                {count > 0 && <span className="ml-1.5 rounded-full bg-primary px-1.5 py-0.5 text-xs text-white">{count}</span>}
              </NavLink>
              <NavLink to="/orders" data-testid="navbar-orders" className={link}>Orders</NavLink>
              {user?.role === 'admin' && <NavLink to="/admin" data-testid="navbar-admin" className={link}>Admin</NavLink>}
              <NavLink to="/profile" data-testid="navbar-profile" title={user?.name} className={(state) => `${link(state)} max-w-max min-w-12 flex-1 truncate sm:max-w-40 sm:flex-none`}>{user?.name ?? 'Profile'}</NavLink>
              <button onClick={handleLogout} data-testid="navbar-logout-btn" className="btn px-2! py-1.5! text-[13px]! text-[#8f2f2f] hover:bg-[#f9e2e2] sm:ml-2 sm:px-3! sm:text-sm!">
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" data-testid="navbar-login" className={link}>Login</NavLink>
              <Link to="/register" data-testid="navbar-register" className="btn-primary ml-2 py-1.5! sm:py-2!">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
