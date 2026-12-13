import { expect, test } from '@playwright/test';
import { mockApi, products } from './mockApi';

const BOOKS = 'rgb(229, 238, 223)';
const NEUTRAL = 'rgb(238, 235, 229)';

test('promo strip is short', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  const box = await page.getByTestId('promo-strip').boundingBox();
  expect(box!.height).toBeLessThan(120);
});

test('first product row is visible without scrolling', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await expect(page.getByTestId('category-tiles')).toBeVisible();
  const box = await page.getByTestId('product-card').first().boundingBox();
  expect(box!.y).toBeLessThan(900);
});

test('category tile filters, and a second click clears it', async ({ page }) => {
  await mockApi(page);
  await page.goto('/?sort=price_asc');
  const tile = page.getByTestId('category-tile-cat-books');
  await tile.click();
  await expect(page).toHaveURL(/category=cat-books/);
  await expect(page).toHaveURL(/sort=price_asc/);
  await expect(page.getByTestId('category-filter')).toHaveValue('cat-books');
  await expect(tile).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('product-card')).toHaveCount(2);
  await tile.click();
  await expect(page).not.toHaveURL(/category=/);
  await expect(tile).toHaveAttribute('aria-pressed', 'false');
});

test('card label and photo background use the category colour', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await expect(page.getByTestId('product-card-prod-3-category')).toHaveCSS('background-color', BOOKS);
  await expect(page.getByTestId('product-card').nth(2).locator('img').locator('..')).toHaveCSS('background-color', BOOKS);
});

test('unknown category is readable', async ({ page }) => {
  const toys = { id: 'cat-toys', name: 'Toys' };
  await mockApi(page, { products: [{ ...products[0], category: toys, categoryId: toys.id }] });
  await page.goto('/');
  const label = page.getByTestId('product-card-prod-1-category');
  await expect(label).toHaveCSS('background-color', NEUTRAL);
  await expect(label).toHaveCSS('color', 'rgb(74, 79, 76)');
});

test('the store has a footer', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await expect(page.getByTestId('footer')).toContainText('ShopPlayground');
});

// Review Focus 4: one spaced and one unbroken 80-character name
test('80 character product names fit a 390px screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const spaced = 'Extra Long Product Name For Layout Checking '.repeat(2).slice(0, 80);
  const unbroken = 'W'.repeat(80);
  await mockApi(page, { products: [{ ...products[0], name: spaced }, { ...products[1], name: unbroken }, ...products.slice(2)] });
  await page.goto('/');
  await expect(page.getByTestId('product-card-prod-2-name')).toHaveText(unbroken);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  for (const card of await page.getByTestId('product-card').all()) {
    const box = await card.boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  }
});
