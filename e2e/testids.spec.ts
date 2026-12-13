import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { mockApi, type Role } from './mockApi';
import baseline from './testids.baseline.json' with { type: 'json' };

// Other people's automation scripts depend on these names, so none may disappear
test('no test id has been removed or renamed', () => {
  const read = (dir: string): string =>
    readdirSync(dir, { withFileTypes: true })
      .map((e) => (e.isDirectory() ? read(join(dir, e.name)) : readFileSync(join(dir, e.name), 'utf8')))
      .join('\n');
  const source = read('src');
  const missing = baseline.filter((id) => ![`"${id}"`, `\`${id}\``, `'${id}'`].some((quoted) => source.includes(quoted)));
  expect(missing).toEqual([]);
});

const routes: [string, Role, string[]][] = [
  ['/', 'guest', ['navbar', 'navbar-logo', 'navbar-home', 'navbar-login', 'navbar-register', 'home-page', 'search-form', 'search-input', 'search-btn', 'category-filter', 'category-option-cat-books', 'price-min', 'price-max', 'price-apply', 'in-stock-only', 'filters-reset', 'sort-select', 'product-card', 'product-card-link', 'product-card-prod-1-name', 'product-card-prod-1-price', 'product-card-prod-1-stock', 'product-card-prod-1-category', 'pagination', 'pagination-prev', 'pagination-next', 'pagination-page-1', 'page-info']],
  ['/', 'user', ['navbar-cart', 'navbar-orders', 'navbar-profile', 'navbar-logout-btn']],
  ['/', 'admin', ['navbar-admin']],
  ['/products/prod-1', 'guest', ['product-detail-page', 'back-btn', 'product-detail-category', 'product-name', 'product-price', 'product-description', 'product-detail-stock', 'quantity-input', 'add-to-cart-btn']],
  ['/login', 'guest', ['login-page', 'login-form', 'login-email-input', 'login-password-input', 'login-submit-btn', 'login-register-link']],
  ['/register', 'guest', ['register-page', 'register-form', 'register-name-input', 'register-email-input', 'register-password-input', 'register-submit-btn', 'register-login-link', 'terms-link']],
  ['/cart', 'user', ['cart-page', 'cart-item', 'cart-item-name', 'cart-item-price', 'cart-quantity-decrease', 'cart-item-quantity', 'cart-quantity-increase', 'cart-item-remove', 'cart-total', 'cart-checkout-btn']],
  ['/checkout', 'user', ['checkout-page', 'checkout-form', 'checkout-step-address', 'checkout-address-input', 'checkout-next-btn', 'checkout-order-summary', 'checkout-shipping-fee', 'checkout-total']],
  ['/orders', 'user', ['orders-page', 'order-status-filter', 'order-sort', 'orders-table', 'order-row', 'order-status', 'order-view-btn']],
  ['/orders/order-0001-abcd', 'user', ['order-detail-page', 'order-detail-status', 'order-detail-total', 'order-detail-address', 'order-detail-shipping', 'order-detail-delivery-date', 'order-detail-payment', 'order-invoice-btn', 'order-item-row']],
  ['/profile', 'user', ['profile-page', 'profile-name', 'profile-email', 'profile-role', 'edit-name-input', 'edit-email-input', 'edit-profile-btn', 'current-password-input', 'new-password-input', 'change-password-btn', 'profile-avatar', 'avatar-input', 'api-docs-link']],
  ['/admin', 'admin', ['admin-layout', 'admin-sidebar', 'admin-header-store-link', 'admin-logout-btn', 'admin-nav-dashboard', 'admin-nav-products', 'admin-nav-users', 'admin-nav-orders', 'admin-dashboard-page', 'stat-total-users', 'stat-total-products', 'stat-total-orders', 'stat-total-revenue']],
  ['/admin/products', 'admin', ['admin-products-page', 'admin-products-add-btn', 'admin-products-search', 'admin-products-search-btn', 'admin-products-table', 'admin-product-row', 'admin-product-edit-btn', 'admin-product-delete-btn']],
  ['/admin/users', 'admin', ['admin-users-page', 'admin-users-search', 'admin-users-search-btn', 'admin-users-table', 'admin-user-row-u-2', 'admin-user-toggle-btn-u-2', 'admin-user-delete-btn-u-2']],
  ['/admin/orders', 'admin', ['admin-orders-page', 'admin-order-status-filter', 'admin-orders-table', 'admin-order-row-order-0001-abcd', 'admin-order-status-select-order-0001-abcd']],
];

for (const [path, role, ids] of routes) {
  test(`${path} as ${role} renders its test ids`, async ({ page }) => {
    await mockApi(page, { as: role });
    await page.goto(path);
    for (const id of ids) await expect(page.getByTestId(id).first(), id).toBeAttached();
  });
}

test('the product form keeps its test ids', async ({ page }) => {
  await mockApi(page, { as: 'admin' });
  await page.goto('/admin/products');
  await page.getByTestId('admin-products-add-btn').click();
  for (const id of ['product-modal', 'product-modal-title', 'product-modal-close-btn', 'product-form', 'product-modal-name', 'product-modal-description', 'product-modal-price', 'product-modal-stock', 'product-modal-category', 'product-modal-upload', 'product-modal-image', 'product-modal-submit', 'product-form-cancel-btn']) {
    await expect(page.getByTestId(id), id).toBeAttached();
  }
});
