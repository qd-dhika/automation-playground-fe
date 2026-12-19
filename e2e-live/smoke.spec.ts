import { expect, test } from '@playwright/test';

// A small, readable example of testing the real shop. Copy it as a starting point.
test.beforeEach(async ({ request }) => {
  // Every test starts from the same data
  const res = await request.post('/api/test/reset');
  expect(res.ok(), 'POST /api/test/reset works only when ENABLE_TEST_API=true').toBeTruthy();
});

test('the API says which commit is running', async ({ request }) => {
  const res = await request.get('/api/version');
  expect(res.ok()).toBeTruthy();
  expect((await res.json()).data).toHaveProperty('commit');
});

test('a shopper logs in, finds a product and adds it to the cart', async ({ page }) => {
  await page.goto('/login');
  await page.getByTestId('login-email-input').fill('user@example.com');
  await page.getByTestId('login-password-input').fill('User123!');
  await page.getByTestId('login-submit-btn').click();
  await expect(page.getByTestId('navbar-profile')).toBeVisible();

  await page.getByTestId('search-input').fill('coffee');
  await page.getByTestId('search-btn').click();
  await expect(page.getByTestId('product-card').first()).toContainText('Coffee');

  await page.getByTestId('product-card-link').first().click();
  await page.getByTestId('add-to-cart-btn').click();
  await expect(page.getByTestId('add-to-cart-message')).toBeVisible();
});

test('a wrong password is refused', async ({ page }) => {
  await page.goto('/login');
  await page.getByTestId('login-email-input').fill('user@example.com');
  await page.getByTestId('login-password-input').fill('wrong-password');
  await page.getByTestId('login-submit-btn').click();
  await expect(page.getByTestId('login-error-message')).toHaveText('Invalid credentials');
});
