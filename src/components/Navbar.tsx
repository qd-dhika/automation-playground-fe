import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../store/auth';
import { logout } from '../api/auth';
import { fetchCart } from '../api/cart';
import { CategoryMenu } from './CategoryMenu';
import { HeaderSearch } from './HeaderSearch';

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:text-primary'}`;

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
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
        <Link to="/" data-testid="navbar-logo" className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          Shop<span className="-ml-2 text-primary">Playground</span>
        </Link>
        <CategoryMenu />
        <HeaderSearch />
        <div className="flex flex-wrap items-center gap-1">
          <NavLink to="/" end data-testid="navbar-home" className={link}>Products</NavLink>
          {isAuthenticated ? (
            <>
              <NavLink to="/cart" data-testid="navbar-cart" className={link}>
                Cart
                {count > 0 && <span className="ml-1.5 rounded-full bg-primary px-1.5 py-0.5 text-xs text-white">{count}</span>}
              </NavLink>
              <NavLink to="/orders" data-testid="navbar-orders" className={link}>Orders</NavLink>
              {user?.role === 'admin' && <NavLink to="/admin" data-testid="navbar-admin" className={link}>Admin</NavLink>}
              <NavLink to="/profile" data-testid="navbar-profile" className={link}>{user?.name ?? 'Profile'}</NavLink>
              <button onClick={handleLogout} data-testid="navbar-logout-btn" className="btn ml-2 bg-rose-50 text-rose-600 hover:bg-rose-100">
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" data-testid="navbar-login" className={link}>Login</NavLink>
              <Link to="/register" data-testid="navbar-register" className="btn-primary ml-2">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
