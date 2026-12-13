import { NavLink } from 'react-router-dom';

const links = [
  { to: '/admin', label: 'Dashboard', testId: 'admin-nav-dashboard' },
  { to: '/admin/products', label: 'Products', testId: 'admin-nav-products' },
  { to: '/admin/users', label: 'Users', testId: 'admin-nav-users' },
  { to: '/admin/orders', label: 'Orders', testId: 'admin-nav-orders' },
];

export function AdminSidebar() {
  return (
    <aside data-testid="admin-sidebar" className="shrink-0 bg-ink md:min-h-screen md:w-56">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <img src="/favicon.svg" alt="" className="h-7 w-7" />
        <span className="font-bold text-white">Admin Panel</span>
      </div>
      <nav className="flex flex-wrap gap-1 p-2 md:flex-col md:p-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/admin'}
            data-testid={link.testId}
            className={({ isActive }) =>
              `block rounded-xl px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
