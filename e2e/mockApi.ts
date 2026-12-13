import type { Page, Route } from '@playwright/test';

export const categories = [
  { id: 'cat-electronics', name: 'Electronics' },
  { id: 'cat-clothing', name: 'Clothing' },
  { id: 'cat-books', name: 'Books' },
  { id: 'cat-home', name: 'Home & Kitchen' },
  { id: 'cat-sports', name: 'Sports' },
];

const names = [
  'Wireless Headphones', 'Cotton T-Shirt', 'Clean Code', 'Coffee Maker', 'Yoga Mat',
  'Mechanical Keyboard', 'Denim Jacket', 'The Quiet Garden', 'Air Fryer', 'Football',
];

export const products = names.map((name, i) => ({
  id: `prod-${i + 1}`,
  name,
  description: `${name} for testing`,
  price: (19.99 + i * 10).toFixed(2),
  stock: 10 + i,
  imageUrl: null,
  category: categories[i % categories.length],
  categoryId: categories[i % categories.length].id,
  isActive: true,
  isBuiltIn: true,
  deletedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
}));

export type Role = 'guest' | 'user' | 'admin';

export interface MockOptions {
  as?: Role;
  /** Replace the product list, e.g. to add a long name or an unknown category */
  products?: typeof products;
  userName?: string;
  /** Sign in as one of the shared demo accounts */
  demo?: boolean;
}

const meta = (total: number, page: number, limit: number) => ({ page, limit, total, totalPages: Math.ceil(total / limit) });

export async function mockApi(page: Page, opts: MockOptions = {}) {
  const role = opts.as ?? 'guest';
  const list = opts.products ?? products;
  const user = {
    id: 'u-1',
    name: opts.userName ?? (role === 'admin' ? 'Admin User' : 'Regular User'),
    email: opts.demo ? (role === 'admin' ? 'demo-admin@example.com' : 'user@example.com') : `${role}@example.com`,
    isDemo: !!opts.demo,
    role: role === 'admin' ? 'admin' : 'user',
    avatarUrl: null as string | null,
  };

  if (role !== 'guest') {
    await page.addInitScript((u) => {
      localStorage.setItem('accessToken', 'test-access');
      localStorage.setItem('refreshToken', 'test-refresh');
      localStorage.setItem('user', JSON.stringify(u));
    }, user);
  }

  const item = { id: 'item-1', quantity: 2, price: list[0].price, product: list[0] };
  const order = {
    id: 'order-0001-abcd', total: '39.98', status: 'pending', shippingAddress: 'Jl. Test 1',
    createdAt: '2026-01-02T00:00:00.000Z', items: [item], user,
    shippingMethod: 'regular', shippingFee: '0', deliveryDate: null as string | null, paymentMethod: 'cod',
  };

  await page.route('**/api/**', async (route: Route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.replace(/^\/api/, '');
    const pageNo = Number(url.searchParams.get('page') ?? 1);
    const limit = Number(url.searchParams.get('limit') ?? 10);
    const send = (data: unknown, extra: object = {}) => route.fulfill({ json: { data, ...extra } });
    const paged = <T>(rows: T[]) => send(rows.slice((pageNo - 1) * limit, pageNo * limit), { meta: meta(rows.length, pageNo, limit) });

    const method = route.request().method();
    if (path === '/categories') return send(categories);
    if (path === '/products' || path === '/admin/products') {
      if (method !== 'GET') return send(list[0]);
      const q = url.searchParams;
      const search = (q.get('search') ?? '').toLowerCase();
      const ids = q.get('categoryId')?.split(',').filter(Boolean);
      const min = Number(q.get('minPrice') || 0);
      const max = Number(q.get('maxPrice') || Infinity);
      const rows = list.filter((p) =>
        p.name.toLowerCase().includes(search) && (!ids?.length || ids.includes(p.category.id)) &&
        Number(p.price) >= min && Number(p.price) <= max && (q.get('inStock') !== 'true' || p.stock > 0));
      const sort = q.get('sort');
      if (sort === 'name_asc' || sort === 'name_desc') rows.sort((a, b) => a.name.localeCompare(b.name) * (sort === 'name_asc' ? 1 : -1));
      if (sort === 'price_asc' || sort === 'price_desc') rows.sort((a, b) => (Number(a.price) - Number(b.price)) * (sort === 'price_asc' ? 1 : -1));
      return paged(rows);
    }
    if (path.startsWith('/products/')) return send(list.find((p) => path.endsWith(`/${p.id}`)) ?? list[0]);
    if (path.startsWith('/admin/products/') || path.startsWith('/admin/users/')) return send({});
    if (path === '/cart') return send(method === 'GET' ? [item] : item);
    if (path.startsWith('/cart/')) return send(item);
    if (path === '/orders') {
      if (method === 'POST') return route.fulfill({ status: 201, json: { data: order } });
      const status = url.searchParams.get('status');
      return paged(!status || status === order.status ? [order] : []);
    }
    if (path.endsWith('/invoice')) return route.fulfill({ contentType: 'application/pdf', body: '%PDF-1.4 test' });
    if (path.startsWith('/orders/')) return send(order);
    if (path === '/profile/avatar') return send({ ...user, avatarUrl: '/favicon.svg' });
    if (path === '/profile') return send(user);
    if (path === '/admin/reset') return send({ message: 'Demo data has been reset' });
    if (path === '/admin/stats') return send({ totalUsers: 2, totalProducts: list.length, totalOrders: 1, totalRevenue: '39.98' });
    if (path === '/admin/users') {
      return paged([
        { ...user, isActive: true, deletedAt: null, createdAt: order.createdAt },
        { id: 'u-2', name: 'Second User', email: 'second@example.com', role: 'user', isActive: false, deletedAt: null, createdAt: order.createdAt },
      ]);
    }
    if (path === '/admin/orders') return paged([order]);
    return route.fulfill({ status: 404, json: { error: 'Not mocked' } });
  });
}
