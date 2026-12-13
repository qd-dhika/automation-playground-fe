import { expect, test, type Page } from '@playwright/test';
import { mockApi, products, type Role } from './mockApi';

// Worst case: nothing to break the lines on
const userName = 'Bartholomew'.padEnd(60, 'w');
const productName = 'Supercalifragilistic'.padEnd(80, 'x');
const longProducts = products.map((p, i) => (i === 0 ? { ...p, name: productName } : p));
const long = (as: Role) => ({ as, userName, products: longProducts });

const routes: [string, Role, string][] = [
  ['/', 'user', 'product-card'],
  ['/', 'admin', 'product-card'],
  ['/', 'guest', 'product-card'],
  ['/products/prod-1', 'user', 'product-detail-page'],
  ['/cart', 'user', 'cart-page'],
  ['/checkout', 'user', 'checkout-page'],
  ['/orders', 'user', 'orders-page'],
  ['/orders/order-0001-abcd', 'user', 'order-detail-page'],
  ['/profile', 'user', 'profile-page'],
  ['/login', 'guest', 'login-page'],
  ['/register', 'guest', 'register-page'],
];

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const width of [390, 1440]) {
  for (const [path, role, ready] of routes) {
    test(`${path} as ${role} fits ${width}px with long names`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await mockApi(page, long(role));
      await page.goto(path);
      await expect(page.getByTestId(ready).first()).toBeVisible();
      expect(await overflow(page)).toBeLessThanOrEqual(0);

      // Cards clip their overflow, so the page width alone does not show that everything is on screen
      const offScreen = await page.evaluate(() =>
        [...document.querySelectorAll('nav a, nav button, nav input, main button, main input, main textarea, main h1, [data-testid$="-total"]')]
          .filter((el) => !el.closest('.overflow-x-auto'))
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return box.width > 0 && (box.left < 0 || box.right > document.documentElement.clientWidth);
          })
          .map((el) => el.getAttribute('data-testid') ?? el.textContent));
      expect(offScreen).toEqual([]);
    });
  }
}

test('the header stays compact at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockApi(page, long('admin'));
  await page.goto('/');
  await expect(page.getByTestId('navbar-logout-btn')).toBeVisible();
  expect((await page.getByTestId('navbar').boundingBox())!.height).toBeLessThanOrEqual(160);
});

test('the open category menu fits 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockApi(page, long('user'));
  await page.goto('/');
  await page.getByTestId('category-menu-btn').click();
  const box = (await page.getByTestId('category-menu').boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
});

/** Contrast of the text against whatever is painted behind it */
const contrasts = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((elements) => {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const paint = (color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
    };
    const luminance = () => {
      const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    return elements.map((el) => {
      const layers: string[] = [];
      for (let node: Element | null = el; node; node = node.parentElement) layers.unshift(getComputedStyle(node).backgroundColor);
      paint('#ffffff');
      layers.forEach(paint);
      const back = luminance();
      paint(getComputedStyle(el).color);
      const front = luminance();
      return { text: el.textContent, ratio: (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05) };
    });
  });

async function expectReadable(page: Page, selector: string) {
  const results = await contrasts(page, selector);
  expect(results.length, selector).toBeGreaterThan(0);
  expect(results.filter((r) => r.ratio < 4.5), selector).toEqual([]);
}

const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

test('every order status badge is readable', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  const rows = statuses.map((status) => ({ id: `order-${status}`, status, total: '1.00', createdAt: '2026-01-02T00:00:00.000Z' }));
  await page.route('**/api/orders?*', (route) => route.fulfill({ json: { data: rows, meta: { page: 1, limit: 10, total: 5, totalPages: 1 } } }));
  await page.goto('/orders');
  await expect(page.getByTestId('order-row')).toHaveCount(statuses.length);
  await expectReadable(page, '.badge');
});

test('the order detail badge is readable', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.goto('/orders/order-0001-abcd');
  await expect(page.getByTestId('order-detail-status')).toBeVisible();
  await expectReadable(page, '.badge');
});

for (const product of products.slice(0, 5)) {
  test(`the ${product.category.name} label uses its category colour and is readable`, async ({ page }) => {
    await mockApi(page);
    await page.goto(`/products/${product.id}`);
    const label = page.getByTestId('product-detail-category');
    await expect(label).toHaveText(product.category.name);
    await expectReadable(page, '[data-testid="product-detail-category"]');
    await expect(label).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  });
}

test('the category menu labels are readable', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await page.getByTestId('category-menu-btn').click();
  await expectReadable(page, '[data-testid="category-menu"] a');
});

test('the orders table shows its action without sideways scrolling at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockApi(page, { as: 'user' });
  await page.goto('/orders');
  await expect(page.getByTestId('order-view-btn')).toBeInViewport({ ratio: 1 });
});

test('a normal name is shown in full at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockApi(page, { as: 'user', userName: 'Indrapati Pribadi' });
  await page.goto('/');
  const cut = await page.getByTestId('navbar-profile').evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(cut).toBeLessThanOrEqual(0);
});
