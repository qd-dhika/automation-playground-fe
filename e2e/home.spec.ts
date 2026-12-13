import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test('search from the cart page shows results on home', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.goto('/cart');
  await page.getByTestId('search-input').fill('Keyboard');
  const request = page.waitForRequest((r) => r.url().includes('/api/products?') && r.url().includes('search=Keyboard'));
  await page.getByTestId('search-btn').click();
  await request;
  await expect(page).toHaveURL(/\/\?q=Keyboard$/);
  await expect(page.getByTestId('product-card')).toHaveCount(1);
});

test('category menu filters home', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await page.getByTestId('category-menu-btn').click();
  await page.getByTestId('nav-category-cat-books').click();
  await expect(page).toHaveURL(/category=cat-books/);
  await expect(page.getByTestId('category-filter')).toHaveValue('cat-books');
});

test('back restores the previous filters', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await page.getByTestId('category-filter').selectOption('cat-books');
  await page.getByTestId('sort-select').selectOption('price_asc');
  await page.goBack();
  await expect(page.getByTestId('sort-select')).toHaveValue('newest');
  await expect(page.getByTestId('category-filter')).toHaveValue('cat-books');
});

test('the search box follows the address bar', async ({ page }) => {
  await mockApi(page);
  await page.goto('/?q=Yoga');
  await expect(page.getByTestId('search-input')).toHaveValue('Yoga');
  await page.getByTestId('navbar-logo').click();
  await expect(page.getByTestId('search-input')).toHaveValue('');
});

test('bad url values are ignored', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await mockApi(page);
  await page.goto('/?page=abc&sort=zzz&category=nope');
  await expect(page.getByTestId('sort-select')).toHaveValue('newest');
  await expect(page.getByTestId('home-page')).toBeVisible();
  await expect(page.getByTestId('product-card').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('a page past the end offers a way back', async ({ page }) => {
  await mockApi(page);
  await page.goto('/?page=99');
  await expect(page.getByTestId('empty-state')).toBeVisible();
  await page.getByTestId('pagination-page-1').click();
  await expect(page.getByTestId('product-card').first()).toBeVisible();
});

test('the category menu closes with Escape', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await page.getByTestId('category-menu-btn').click();
  await expect(page.getByTestId('category-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('category-menu')).toBeHidden();
});
