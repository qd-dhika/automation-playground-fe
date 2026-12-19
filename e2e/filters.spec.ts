import { expect, test, type Page } from '@playwright/test';
import { mockApi, products } from './mockApi';

/** Query string of every product list request, newest last */
function productRequests(page: Page) {
  const seen: URLSearchParams[] = [];
  page.on('request', (r) => {
    const url = new URL(r.url());
    if (url.pathname === '/api/products') seen.push(url.searchParams);
  });
  return () => seen.at(-1)!;
}

const param = (page: Page, name: string) => new URL(page.url()).searchParams.get(name);

test('several categories can be ticked, and Back restores the choice', async ({ page }) => {
  await mockApi(page);
  const last = productRequests(page);
  await page.goto('/');
  await page.getByTestId('category-option-cat-books').check();
  await page.getByTestId('category-option-cat-home').check();
  await expect(page.getByTestId('product-card')).toHaveCount(4);
  expect(param(page, 'category')).toBe('cat-books,cat-home');
  expect(last().get('categoryId')).toBe('cat-books,cat-home');
  await page.goBack();
  await expect(page.getByTestId('category-option-cat-home')).not.toBeChecked();
  await expect(page.getByTestId('category-option-cat-books')).toBeChecked();
  await expect(page.getByTestId('product-card')).toHaveCount(2);
  await page.getByTestId('category-option-cat-books').uncheck();
  await expect(page).not.toHaveURL(/category=/);
});

test('category tiles add to and remove from the ticked categories', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await page.getByTestId('category-tile-cat-books').click();
  await page.getByTestId('category-tile-cat-home').click();
  await expect(page.getByTestId('category-option-cat-books')).toBeChecked();
  await expect(page.getByTestId('category-option-cat-home')).toBeChecked();
  await page.getByTestId('category-tile-cat-books').click();
  await expect(page.getByTestId('category-option-cat-books')).not.toBeChecked();
  expect(param(page, 'category')).toBe('cat-home');
});

test('a header menu link replaces the ticked categories', async ({ page }) => {
  await mockApi(page);
  await page.goto('/?category=cat-home,cat-sports');
  await page.getByTestId('category-menu-btn').click();
  await page.getByTestId('nav-category-cat-books').click();
  await expect(page.getByTestId('category-option-cat-books')).toBeChecked();
  await expect(page.getByTestId('category-option-cat-home')).not.toBeChecked();
});

test('the address bar fills every control', async ({ page }) => {
  await mockApi(page);
  const last = productRequests(page);
  await page.goto('/?category=cat-books,cat-home&min=30&max=90&stock=1&sort=name_desc');
  await expect(page.getByTestId('category-option-cat-books')).toBeChecked();
  await expect(page.getByTestId('category-option-cat-home')).toBeChecked();
  await expect(page.getByTestId('price-min')).toHaveValue('30');
  await expect(page.getByTestId('price-max')).toHaveValue('90');
  await expect(page.getByTestId('in-stock-only')).toBeChecked();
  await expect(page.getByTestId('sort-select')).toHaveValue('name_desc');
  await expect(page.getByTestId('product-card').first()).toBeVisible();
  expect(Object.fromEntries(last())).toMatchObject({ categoryId: 'cat-books,cat-home', minPrice: '30', maxPrice: '90', inStock: 'true', sort: 'name_desc' });
});

test('the price range applies with the button or Enter and starts from page 1', async ({ page }) => {
  await mockApi(page);
  await page.goto('/?page=2');
  await page.getByTestId('price-min').fill('30');
  await page.getByTestId('price-max').fill('50');
  await page.getByTestId('price-apply').click();
  await expect(page).toHaveURL(/\/\?min=30&max=50$/);
  await expect(page.getByTestId('product-card')).toHaveCount(2);
  await page.getByTestId('price-max').fill('');
  await page.getByTestId('price-max').press('Enter');
  await expect(page).toHaveURL(/\/\?min=30$/);
  // The address changes before the page does. Going back in that gap would skip the page showing
  // the new range, and the box would keep what was typed.
  await expect(page.getByTestId('product-card')).not.toHaveCount(2);
  await page.goBack();
  await expect(page.getByTestId('price-max')).toHaveValue('50');
});

// Review Focus 3
test('negative and text prices are ignored', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await mockApi(page);
  const last = productRequests(page);
  await page.goto('/?min=-5&max=abc&stock=yes&category=nope');
  await expect(page.getByTestId('product-card')).toHaveCount(8);
  await expect(page.getByTestId('price-min')).toHaveValue('');
  await expect(page.getByTestId('price-max')).toHaveValue('');
  await expect(page.getByTestId('in-stock-only')).not.toBeChecked();
  expect(last().has('minPrice') || last().has('maxPrice') || last().has('inStock') || last().has('categoryId')).toBe(false);
  await page.getByTestId('price-min').fill('cheap');
  await page.getByTestId('price-max').fill('-1');
  await page.getByTestId('price-apply').click();
  await expect(page.getByTestId('price-min')).toHaveValue('');
  await expect(page.getByTestId('price-max')).toHaveValue('');
  await expect(page).not.toHaveURL(/min=|max=/);
  expect(errors).toEqual([]);
});

test('a minimum above the maximum shows an empty list', async ({ page }) => {
  await mockApi(page);
  await page.goto('/?min=90&max=10');
  await expect(page.getByTestId('empty-state')).toBeVisible();
  await expect(page.getByTestId('price-min')).toHaveValue('90');
  await page.getByTestId('filters-reset').click();
  await expect(page.getByTestId('product-card').first()).toBeVisible();
});

test('in stock only hides sold out products', async ({ page }) => {
  await mockApi(page, { products: [{ ...products[0], stock: 0 }, products[1]] });
  await page.goto('/');
  await expect(page.getByTestId('product-card')).toHaveCount(2);
  await page.getByTestId('in-stock-only').check();
  await expect(page.getByTestId('product-card')).toHaveCount(1);
  await expect(page).toHaveURL(/stock=1/);
});

test('reset clears the filters but keeps search and sort', async ({ page }) => {
  await mockApi(page);
  await page.goto('/?q=o&sort=price_desc&category=cat-books&min=1&max=500&stock=1');
  await page.getByTestId('filters-reset').click();
  await expect(page).toHaveURL(/\/\?q=o&sort=price_desc$/);
  await expect(page.getByTestId('category-option-cat-books')).not.toBeChecked();
  await expect(page.getByTestId('price-min')).toHaveValue('');
});

test('products can be sorted by name', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await page.getByTestId('sort-select').selectOption('name_asc');
  await expect(page.getByTestId('product-card').first()).toContainText('Air Fryer');
  await page.getByTestId('sort-select').selectOption('name_desc');
  await expect(page.getByTestId('product-card').first()).toContainText('Yoga Mat');
});

test('orders can be filtered by status and sorted', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  const seen: URLSearchParams[] = [];
  page.on('request', (r) => {
    const url = new URL(r.url());
    if (url.pathname === '/api/orders') seen.push(url.searchParams);
  });
  await page.goto('/orders');
  await expect(page.getByTestId('order-row')).toHaveCount(1);
  await page.getByTestId('order-status-filter').selectOption('shipped');
  await expect(page.getByTestId('orders-empty')).toBeVisible();
  expect(seen.at(-1)!.get('status')).toBe('shipped');
  await page.getByTestId('order-sort').selectOption('total_asc');
  await expect(page).toHaveURL(/status=shipped&sort=total_asc/);
  await expect.poll(() => seen.at(-1)!.get('sort')).toBe('total_asc');
  await page.goBack();
  await expect(page.getByTestId('order-sort')).toHaveValue('date_desc');
  await page.goBack();
  await expect(page.getByTestId('order-status-filter')).toHaveValue('');
  await expect(page.getByTestId('order-row')).toHaveCount(1);
});

test('bad order filters in the address bar are not sent', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  const request = page.waitForRequest((r) => r.url().includes('/api/orders?'));
  await page.goto('/orders?status=lost&sort=zzz&page=-1');
  const query = new URL((await request).url()).searchParams;
  expect(query.has('status')).toBe(false);
  expect(query.get('sort')).toBe('date_desc');
  expect(query.get('page')).toBe('1');
  await expect(page.getByTestId('order-row')).toHaveCount(1);
});

test('order detail shows shipping, delivery date and payment', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.route('**/api/orders/order-0001-abcd', (route) => route.fulfill({
    json: { data: { id: 'order-0001-abcd', total: '44.98', status: 'pending', shippingAddress: 'Jl. Test 1', createdAt: '2026-01-02T00:00:00.000Z', items: [], shippingMethod: 'express', shippingFee: '5', deliveryDate: '2026-01-09', paymentMethod: 'card' } },
  }));
  await page.goto('/orders/order-0001-abcd');
  await expect(page.getByTestId('order-detail-shipping')).toHaveText('Express ($5.00)');
  await expect(page.getByTestId('order-detail-delivery-date')).toHaveText('9 Jan 2026');
  await expect(page.getByTestId('order-detail-payment')).toHaveText('Card');
});

test('an order without a delivery date says so', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.goto('/orders/order-0001-abcd');
  await expect(page.getByTestId('order-detail-shipping')).toHaveText('Regular (free)');
  await expect(page.getByTestId('order-detail-delivery-date')).toHaveText('Not chosen');
  await expect(page.getByTestId('order-detail-payment')).toHaveText('Cash on delivery');
});

test('the invoice button downloads the PDF', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.goto('/orders/order-0001-abcd');
  const download = page.waitForEvent('download');
  await page.getByTestId('order-invoice-btn').click();
  expect((await download).suggestedFilename()).toBe('invoice-order-00.pdf');
});

test('a failed invoice download shows a toast', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.route('**/api/orders/*/invoice', (route) => route.fulfill({ status: 500, json: { error: 'boom' } }));
  await page.goto('/orders/order-0001-abcd');
  await page.getByTestId('order-invoice-btn').click();
  await expect(page.getByTestId('toast')).toContainText('invoice');
  await expect(page.getByTestId('order-invoice-btn')).toBeEnabled();
});
