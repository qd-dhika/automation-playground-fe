import { expect, test, type Page } from '@playwright/test';
import { mockApi, products } from './mockApi';

// Each admin page, the test id that shows its data has arrived, and whether it has badges
const pages = [
  { path: '/admin', ready: 'stat-total-users', badges: false },
  { path: '/admin/products', ready: 'admin-product-row', badges: true },
  { path: '/admin/users', ready: 'admin-user-row-u-2', badges: true },
  { path: '/admin/orders', ready: 'admin-order-row-order-0001-abcd', badges: true },
];

const longProducts = products.map((p, i) =>
  i === 0 ? { ...p, name: 'Wireless Noise Cancelling Over Ear Headphones With Extra Long Battery Life Edition' } : p,
);
const userName = 'Bartholomew Maximilian Fitzgerald Featherstonehaugh Junior';

async function open(page: Page, path: string, ready: string) {
  await mockApi(page, { as: 'admin', products: longProducts, userName });
  await page.goto(path);
  await expect(page.getByTestId(ready).first()).toBeVisible();
}

for (const { path, ready, badges } of pages) {
  test(`${path} has no gradient background`, async ({ page }) => {
    await open(page, path, ready);
    const count = await page.evaluate(
      () => [...document.querySelectorAll('*')].filter((el) => getComputedStyle(el).backgroundImage.includes('gradient')).length,
    );
    expect(count).toBe(0);
  });

  for (const width of [390, 1440]) {
    test(`${path} has no horizontal page scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await open(page, path, ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      for (const table of await page.locator('table').all()) {
        const card = await table.evaluate((el) => {
          const parent = el.parentElement!;
          return { overflowX: getComputedStyle(parent).overflowX, right: parent.getBoundingClientRect().right };
        });
        expect(card.overflowX).toBe('auto');
        expect(card.right).toBeLessThanOrEqual(width);
      }
    });
  }

  if (badges) {
    test(`${path} badges are readable`, async ({ page }) => {
      await open(page, path, ready);
      const ratios = await page.locator('.badge').evaluateAll((els) => {
        const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
        // Painting the colour lets the browser convert any notation to sRGB
        const luminance = (...layers: string[]) => {
          for (const layer of ['#fff', ...layers]) {
            context.fillStyle = layer;
            context.fillRect(0, 0, 1, 1);
          }
          const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => {
            const s = v / 255;
            return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        return els.map((el) => {
          const { color, backgroundColor } = getComputedStyle(el);
          const [low, high] = [luminance(backgroundColor, color), luminance(backgroundColor)].sort((a, b) => a - b);
          return { text: el.textContent, ratio: (high + 0.05) / (low + 0.05) };
        });
      });
      expect(ratios.length).toBeGreaterThan(0);
      for (const { text, ratio } of ratios) expect(ratio, `badge "${text}"`).toBeGreaterThanOrEqual(4.5);
    });
  }
}

test('product table shows categories in their colour', async ({ page }) => {
  await open(page, '/admin/products', 'admin-product-row');
  const label = page.getByTestId('admin-product-row').nth(2).getByText('Books', { exact: true });
  await expect(label).toHaveCSS('background-color', 'rgb(229, 238, 223)');
});

test('product modal fits a 390px screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, '/admin/products', 'admin-product-row');
  await page.getByTestId('admin-products-add-btn').click();
  const modal = page.getByTestId('product-modal');
  const box = (await modal.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(844);
  expect(await modal.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  await page.getByTestId('product-modal-submit').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('product-modal-submit')).toBeInViewport();
});
