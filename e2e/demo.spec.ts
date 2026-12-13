import { expect, test, type Page } from '@playwright/test';
import { mockApi, products } from './mockApi';

const READ_ONLY = 'Read-only for the demo admin';

/** prod-1 is seeded, prod-2 was added by a tester */
const mixed = products.map((p, i) => (i === 1 ? { ...p, isBuiltIn: false } : p));

/** Collects the calls that change something */
function writes(page: Page) {
  const calls: string[] = [];
  page.on('request', (r) => {
    const path = new URL(r.url()).pathname;
    if (path.startsWith('/api/') && r.method() !== 'GET') calls.push(`${r.method()} ${path}`);
  });
  return calls;
}

/** Makes one method on one path fail, leaving the rest of the mock alone */
async function refuse(page: Page, url: string, method: string, status = 403, error = READ_ONLY) {
  await page.route(url, (route) =>
    route.request().method() === method ? route.fulfill({ status, json: { error } }) : route.fallback());
}

for (const path of ['/admin', '/admin/products', '/admin/users', '/admin/orders']) {
  test(`the demo admin is told the limits on ${path}`, async ({ page }) => {
    await mockApi(page, { as: 'admin', demo: true });
    await page.goto(path);
    await expect(page.getByTestId('demo-admin-banner')).toContainText('demo admin');
  });
}

test('the main admin sees no demo banner', async ({ page }) => {
  await mockApi(page, { as: 'admin' });
  await page.goto('/admin');
  await expect(page.getByTestId('admin-reset-btn')).toBeVisible();
  await expect(page.getByTestId('demo-admin-banner')).toHaveCount(0);
});

test('the demo admin cannot reset the data', async ({ page }) => {
  await mockApi(page, { as: 'admin', demo: true });
  await page.goto('/admin');
  await expect(page.getByTestId('stat-total-users')).toBeVisible();
  await expect(page.getByTestId('admin-reset-btn')).toHaveCount(0);
});

test('the demo admin can change added products but not built-in ones', async ({ page }) => {
  await mockApi(page, { as: 'admin', demo: true, products: mixed });
  await page.goto('/admin/products');
  const rows = page.getByTestId('admin-product-row');
  await expect(rows.nth(0).getByTestId('admin-product-edit-btn')).toBeDisabled();
  await expect(rows.nth(0).getByTestId('admin-product-delete-btn')).toBeDisabled();
  await expect(rows.nth(1).getByTestId('admin-product-edit-btn')).toBeEnabled();
  await expect(rows.nth(1).getByTestId('admin-product-delete-btn')).toBeEnabled();
  await expect(page.getByTestId('admin-products-add-btn')).toBeEnabled();
});

test('the demo admin cannot upload an image but can paste a link', async ({ page }) => {
  await mockApi(page, { as: 'admin', demo: true });
  await page.goto('/admin/products');
  await page.getByTestId('admin-products-add-btn').click();
  await expect(page.getByTestId('product-modal-upload')).toBeDisabled();
  await expect(page.getByTestId('product-modal-image')).toBeEnabled();
  await expect(page.getByTestId('product-modal-submit')).toBeEnabled();
});

test('the main admin can change built-in products and upload', async ({ page }) => {
  await mockApi(page, { as: 'admin' });
  await page.goto('/admin/products');
  await expect(page.getByTestId('admin-product-edit-btn').first()).toBeEnabled();
  await expect(page.getByTestId('admin-product-delete-btn').first()).toBeEnabled();
  await page.getByTestId('admin-products-add-btn').click();
  await expect(page.getByTestId('product-modal-upload')).toBeEnabled();
});

test('the demo admin cannot change any user', async ({ page }) => {
  await mockApi(page, { as: 'admin', demo: true });
  await page.goto('/admin/users');
  for (const id of ['u-1', 'u-2']) {
    await expect(page.getByTestId(`admin-user-toggle-btn-${id}`)).toBeDisabled();
    await expect(page.getByTestId(`admin-user-delete-btn-${id}`)).toBeDisabled();
  }
  await expect(page.getByTestId('admin-users-search')).toHaveAttribute('placeholder', 'Search by name...');
});

test('the demo admin can change an order status', async ({ page }) => {
  await mockApi(page, { as: 'admin', demo: true });
  await page.goto('/admin/orders');
  await expect(page.getByTestId('admin-order-status-select-order-0001-abcd')).toBeEnabled();
});

test('a refused product delete shows the server message', async ({ page }) => {
  await mockApi(page, { as: 'admin' });
  await refuse(page, '**/api/admin/products/*', 'DELETE');
  await page.goto('/admin/products');
  await page.getByTestId('admin-product-delete-btn').first().click();
  await page.getByTestId('confirm-ok-btn').click();
  await expect(page.getByTestId('toast')).toContainText(READ_ONLY);
});

test('a refused product save shows the server message', async ({ page }) => {
  await mockApi(page, { as: 'admin' });
  await refuse(page, '**/api/admin/products/*', 'PUT');
  await page.goto('/admin/products');
  await page.getByTestId('admin-product-edit-btn').first().click();
  await page.getByTestId('product-modal-submit').click();
  await expect(page.getByTestId('product-form-error')).toHaveText(READ_ONLY);
});

for (const [name, method, button, confirm] of [
  ['deactivation', 'PUT', 'admin-user-toggle-btn-u-2', false],
  ['deletion', 'DELETE', 'admin-user-delete-btn-u-2', true],
] as const) {
  test(`a refused user ${name} shows the server message`, async ({ page }) => {
    await mockApi(page, { as: 'admin' });
    await refuse(page, '**/api/admin/users/*', method);
    await page.goto('/admin/users');
    await page.getByTestId(button).click();
    if (confirm) await page.getByTestId('confirm-ok-btn').click();
    await expect(page.getByTestId('toast')).toContainText(READ_ONLY);
  });
}

test('resetting the data asks first', async ({ page }) => {
  await mockApi(page, { as: 'admin' });
  const calls = writes(page);
  await page.goto('/admin');
  await page.getByTestId('admin-reset-btn').click();
  await expect(page.getByTestId('confirm-dialog')).toBeVisible();
  await page.getByTestId('confirm-cancel-btn').click();
  await expect(page.getByTestId('confirm-dialog')).toHaveCount(0);
  expect(calls).toEqual([]);
});

test('a confirmed reset is sent once, reports success and reloads the figures', async ({ page }) => {
  await mockApi(page, { as: 'admin' });
  const calls = writes(page);
  let statsLoads = 0;
  page.on('request', (r) => { if (r.url().endsWith('/api/admin/stats')) statsLoads++; });
  await page.goto('/admin');
  await page.getByTestId('admin-reset-btn').click();
  await page.getByTestId('confirm-ok-btn').click();
  await expect(page.getByTestId('toast')).toContainText('Demo data has been reset');
  expect(calls).toEqual(['POST /api/admin/reset']);
  await expect.poll(() => statsLoads).toBe(2);
});

test('a failed reset says why', async ({ page }) => {
  await mockApi(page, { as: 'admin' });
  await refuse(page, '**/api/admin/reset', 'POST', 500, 'Reset failed, nothing was changed');
  await page.goto('/admin');
  await page.getByTestId('admin-reset-btn').click();
  await page.getByTestId('confirm-ok-btn').click();
  await expect(page.getByTestId('toast')).toContainText('Reset failed, nothing was changed');
  await expect(page.getByTestId('admin-reset-btn')).toBeEnabled();
});

test('a demo account cannot change its email or password', async ({ page }) => {
  await mockApi(page, { as: 'user', demo: true });
  await page.goto('/profile');
  await expect(page.getByTestId('demo-account-notice')).toBeVisible();
  for (const id of ['edit-email-input', 'current-password-input', 'new-password-input', 'change-password-btn']) {
    await expect(page.getByTestId(id), id).toBeDisabled();
  }
  await expect(page.getByTestId('edit-name-input')).toBeEnabled();
  await expect(page.getByTestId('edit-profile-btn')).toBeEnabled();
});

test('a demo account saves only its name and stays a demo account', async ({ page }) => {
  await mockApi(page, { as: 'admin', demo: true });
  await page.goto('/profile');
  await page.getByTestId('edit-name-input').fill('New name');
  const [request] = await Promise.all([
    page.waitForRequest((r) => r.method() === 'PUT' && r.url().endsWith('/api/profile')),
    page.getByTestId('edit-profile-btn').click(),
  ]);
  expect(request.postDataJSON()).toEqual({ name: 'New name' });
  await expect(page.getByTestId('toast')).toContainText('Profile saved');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('user')!).isDemo)).toBe(true);
});

test('another account can change its email and password', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.goto('/profile');
  await expect(page.getByTestId('edit-email-input')).toBeEnabled();
  await expect(page.getByTestId('new-password-input')).toBeEnabled();
  await expect(page.getByTestId('demo-account-notice')).toHaveCount(0);
});

test('a session stored before demo accounts existed still works', async ({ page }) => {
  await mockApi(page, { as: 'admin' });
  await page.addInitScript(() => {
    localStorage.setItem('user', JSON.stringify({ id: 'u-1', name: 'Old Session', email: 'admin@example.com', role: 'admin' }));
  });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/admin');
  await expect(page.getByTestId('admin-reset-btn')).toBeVisible();
  await expect(page.getByTestId('demo-admin-banner')).toHaveCount(0);
  await page.goto('/profile');
  await expect(page.getByTestId('edit-email-input')).toBeEnabled();
  expect(errors).toEqual([]);
});

/** A session that is stored once only, so the app can really clear it */
async function staleSession(page: Page, refreshToken: string | null) {
  await mockApi(page);
  await page.addInitScript((token) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('accessToken', 'stale');
    if (token) localStorage.setItem('refreshToken', token);
    localStorage.setItem('user', JSON.stringify({ id: 'gone', name: 'Removed', email: 'gone@example.com', role: 'user' }));
  }, refreshToken);
}

for (const { name, token, refresh } of [
  { name: 'no refresh token', token: null, refresh: 401 },
  { name: 'a refused refresh token', token: 'stale-refresh', refresh: 401 },
  { name: 'a new token that is refused too', token: 'stale-refresh', refresh: 200 },
]) {
  test(`a 401 with ${name} ends on the login page`, async ({ page }) => {
    await staleSession(page, token);
    await page.route('**/api/profile', (route) => route.fulfill({ status: 401, json: { error: 'Unauthorized' } }));
    await page.route('**/api/auth/refresh', (route) =>
      route.fulfill({ status: refresh, json: refresh === 200 ? { data: { accessToken: 'also-stale' } } : { error: 'Invalid refresh token' } }));
    await page.goto('/profile');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByTestId('login-page')).toBeVisible();
    await expect(page.getByTestId('navbar-login')).toBeVisible();
    expect(await page.evaluate(() => [localStorage.getItem('accessToken'), localStorage.getItem('user')])).toEqual([null, null]);
  });
}

test('a wrong current password does not sign the user out', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.route('**/api/auth/refresh', (route) => route.fulfill({ json: { data: { accessToken: 'test-access' } } }));
  await refuse(page, '**/api/profile/password', 'PUT', 401, 'Current password is incorrect');
  await page.goto('/profile');
  await page.getByTestId('current-password-input').fill('wrong-password');
  await page.getByTestId('new-password-input').fill('NewPassword1!');
  await page.getByTestId('change-password-btn').click();
  await expect(page.getByTestId('change-password-error')).toHaveText('Current password is incorrect');
  await expect(page).toHaveURL(/\/profile$/);
});

test('a wrong password stays on the login page with its message', async ({ page }) => {
  await mockApi(page);
  await page.route('**/api/auth/login', (route) => route.fulfill({ status: 401, json: { error: 'Invalid email or password' } }));
  await page.goto('/login');
  await page.getByTestId('login-email-input').fill('user@example.com');
  await page.getByTestId('login-password-input').fill('wrong-password');
  await page.getByTestId('login-submit-btn').click();
  await expect(page.getByTestId('login-error-message')).toHaveText('Invalid email or password');
});

test('the demo admin cannot pick a profile photo, the demo shopper can', async ({ page }) => {
  await mockApi(page, { as: 'admin', demo: true });
  await page.goto('/profile');
  await expect(page.getByTestId('avatar-input')).toBeDisabled();

  const shopper = await page.context().browser()!.newPage({ baseURL: new URL(page.url()).origin });
  await mockApi(shopper, { as: 'user', demo: true });
  await shopper.goto('/profile');
  await expect(shopper.getByTestId('avatar-input')).toBeEnabled();
  await shopper.close();
});
