import type { Page, Route } from '@playwright/test';
import { checkCoupon } from './mockCoupons';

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

export interface MockReview {
  id: string; productId: string; userId: string; author: string;
  rating: number; title: string | null; body: string; createdAt: string;
}

export interface MockOptions {
  as?: Role;
  /** Replace the product list, e.g. to add a long name or an unknown category */
  products?: typeof products;
  userName?: string;
  /** Sign in as one of the shared demo accounts */
  demo?: boolean;
  /** Reviews that exist before the test starts; the signed-in mock user is `u-1` */
  reviews?: MockReview[];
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

  const reviews: MockReview[] = [...(opts.reviews ?? [])];
  const stats = (productId: string) => {
    const rows = reviews.filter((r) => r.productId === productId);
    const average = rows.length ? Math.round((rows.reduce((sum, r) => sum + r.rating, 0) / rows.length) * 10) / 10 : null;
    return { ratingAverage: average, reviewCount: rows.length };
  };
  const rated = <T extends { id: string }>(p: T) => ({ ...p, ...stats(p.id) });
  const shown = (r: MockReview) => ({
    id: r.id, rating: r.rating, title: r.title, body: r.body, createdAt: r.createdAt, author: r.author,
    mine: role !== 'guest' && r.userId === user.id,
  });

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
    if (path === '/coupons/validate') {
      const { code, subtotal } = route.request().postDataJSON() as { code: string; subtotal: number };
      return route.fulfill(checkCoupon(code, subtotal));
    }
    const reviewsOf = path.match(/^\/products\/([^/]+)\/reviews$/);
    if (reviewsOf) {
      const productId = reviewsOf[1];
      if (method === 'POST') {
        const input = route.request().postDataJSON() as { rating?: number; title?: string; body?: string };
        if (reviews.some((r) => r.productId === productId && r.userId === user.id)) {
          return route.fulfill({ status: 409, json: { error: 'You already reviewed this product' } });
        }
        if (!input.body?.trim()) return route.fulfill({ status: 400, json: { error: 'Write a review', fields: { body: 'Write a review' } } });
        const created = {
          id: `rev-${reviews.length + 100}`, productId, userId: user.id, author: `${user.name.split(' ')[0]} ${user.name.split(' ').pop()![0]}.`,
          rating: input.rating ?? 5, title: input.title ?? null, body: input.body, createdAt: new Date().toISOString(),
        };
        reviews.push(created);
        return route.fulfill({ status: 201, json: { data: shown(created) } });
      }
      const mineRow = reviews.find((r) => r.productId === productId && r.userId === user.id);
      const rows = reviews.filter((r) => r.productId === productId);
      const sort = url.searchParams.get('sort');
      rows.sort((a, b) =>
        sort === 'highest' ? b.rating - a.rating : sort === 'lowest' ? a.rating - b.rating : b.createdAt.localeCompare(a.createdAt));
      const distribution = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [n, rows.filter((r) => r.rating === n).length]));
      const reviewLimit = Number(url.searchParams.get('limit') ?? 5);
      return route.fulfill({
        json: {
          data: rows.slice((pageNo - 1) * reviewLimit, pageNo * reviewLimit).map(shown),
          mine: role !== 'guest' && mineRow ? shown(mineRow) : null,
          meta: { ...meta(rows.length, pageNo, reviewLimit), average: stats(productId).ratingAverage, count: rows.length, distribution },
        },
      });
    }
    const reviewOne = path.match(/^\/reviews\/([^/]+)$/);
    if (reviewOne) {
      const found = reviews.find((r) => r.id === reviewOne[1]);
      if (!found) return route.fulfill({ status: 404, json: { error: 'Review not found' } });
      if (method === 'DELETE') {
        reviews.splice(reviews.indexOf(found), 1);
        return send({ message: 'Review deleted' });
      }
      const input = route.request().postDataJSON() as { rating: number; title?: string; body: string };
      Object.assign(found, { rating: input.rating, title: input.title ?? null, body: input.body });
      return send(shown(found));
    }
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
      const minRating = Number(q.get('minRating') || 0);
      const result = rows.map(rated).filter((p) => !minRating || (p.ratingAverage ?? 0) >= minRating);
      if (sort === 'rating') result.sort((a, b) => (b.ratingAverage ?? 0) - (a.ratingAverage ?? 0) || b.reviewCount - a.reviewCount);
      return paged(result);
    }
    if (path.startsWith('/products/')) return send(rated(list.find((p) => path.endsWith(`/${p.id}`)) ?? list[0]));
    if (path.startsWith('/admin/products/') || path.startsWith('/admin/users/')) return send({});
    if (path === '/cart') return send(method === 'GET' ? [item] : item);
    if (path.startsWith('/cart/')) return send(item);
    if (path === '/orders') {
      if (method === 'POST') {
        const { couponCode } = route.request().postDataJSON() as { couponCode?: string };
        if (!couponCode) return route.fulfill({ status: 201, json: { data: order } });
        const subtotal = Number(item.price) * item.quantity;
        const checked = checkCoupon(couponCode, subtotal);
        if (checked.status !== 200) return route.fulfill(checked);
        const { code, discount } = (checked.json as { data: { code: string; discount: number } }).data;
        return route.fulfill({
          status: 201,
          json: { data: { ...order, couponCode: code, discount: discount.toFixed(2), total: (Number(order.total) - discount).toFixed(2) } },
        });
      }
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
