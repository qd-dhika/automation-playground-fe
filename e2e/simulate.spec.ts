import { expect, test, type Page } from '@playwright/test';
import { mockApi } from './mockApi';

// Sits on top of the shared mock: it records what the page sent and plays the simulation
async function recordApi(page: Page) {
  const seen: URL[] = [];
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    seen.push(url);
    const fail = url.searchParams.get('fail');
    const delay = Number(url.searchParams.get('delay') ?? 0);
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    if (fail) return route.fulfill({ status: Number(fail), json: { error: `Simulated ${fail} error` } });
    return route.fallback();
  });
  return seen;
}

const setup = async (page: Page) => {
  await mockApi(page);
  return recordApi(page);
};

test('there is no banner and no extra query without a simulation', async ({ page }) => {
  const seen = await setup(page);
  await page.goto('/');
  await expect(page.getByTestId('product-card').first()).toBeVisible();
  await expect(page.getByTestId('sim-banner')).toHaveCount(0);
  expect(seen.length).toBeGreaterThan(0);
  expect(seen.every((u) => !u.searchParams.has('delay') && !u.searchParams.has('fail'))).toBe(true);
});

test('the banner shows what is simulated and every API request carries it', async ({ page }) => {
  const seen = await setup(page);
  await page.goto('/?delay=300&fail=500');
  await expect(page.getByTestId('sim-banner')).toHaveText(/Simulation on: delay 300 ms, fail 500/);
  await expect.poll(() => seen.length).toBeGreaterThan(0);
  expect(seen.every((u) => u.searchParams.get('delay') === '300' && u.searchParams.get('fail') === '500')).toBe(true);
});

test('the banner names only what is on', async ({ page }) => {
  await setup(page);
  await page.goto('/?delay=1');
  await expect(page.getByTestId('sim-banner')).toHaveText(/^Simulation on: delay 1 msTurn off$/);
});

test('the banner fits a phone screen', async ({ page }) => {
  await setup(page);
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/?delay=100&fail=503');
  const box = await page.getByTestId('sim-banner').boundingBox();
  expect(box!.width).toBeLessThanOrEqual(390);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('Turn off removes the banner and the parameters', async ({ page }) => {
  const seen = await setup(page);
  await page.goto('/?delay=100');
  await page.getByTestId('sim-off-btn').click();
  await expect(page.getByTestId('sim-banner')).toHaveCount(0);
  await expect(page.getByTestId('product-card').first()).toBeVisible();
  const before = seen.length;
  await page.reload();
  await expect(page.getByTestId('sim-banner')).toHaveCount(0);
  await expect.poll(() => seen.length).toBeGreaterThan(before);
  expect(seen.slice(before).every((u) => !u.searchParams.has('delay'))).toBe(true);
});

test('delay keeps the loading state on screen', async ({ page }) => {
  await setup(page);
  await page.goto('/?delay=3000');
  await expect(page.getByTestId('loading')).toBeVisible();
  await expect(page.getByTestId('loading')).toBeVisible();
  await expect(page.getByTestId('product-card').first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('loading')).toHaveCount(0);
});

test('fail=503 shows the existing error state', async ({ page }) => {
  await setup(page);
  await page.goto('/?fail=503');
  await expect(page.getByTestId('error-message')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('product-card')).toHaveCount(0);
});

test('the simulation survives in-app navigation and a reload', async ({ page }) => {
  const seen = await setup(page);
  await page.goto('/?delay=200');
  await page.getByTestId('product-card-link').first().click();
  await expect(page).toHaveURL(/\/products\/prod-1$/);
  await expect(page.getByTestId('sim-banner')).toBeVisible();
  await expect(page.getByTestId('product-name')).toBeVisible();
  expect(seen.filter((u) => u.pathname.startsWith('/api/products/')).every((u) => u.searchParams.get('delay') === '200')).toBe(true);
  await page.reload();
  await expect(page.getByTestId('sim-banner')).toHaveText(/delay 200 ms/);
  await expect(page.getByTestId('product-name')).toBeVisible();
});

test('a page address on any page starts the simulation', async ({ page }) => {
  await setup(page);
  await page.goto('/products/prod-1?fail=503');
  await expect(page.getByTestId('sim-banner')).toHaveText(/fail 503/);
});

test('?simulate=off clears a running simulation', async ({ page }) => {
  const seen = await setup(page);
  await page.goto('/?fail=503');
  await expect(page.getByTestId('sim-banner')).toBeVisible();
  await page.goto('/?simulate=off');
  await expect(page.getByTestId('sim-banner')).toHaveCount(0);
  await expect(page.getByTestId('product-card').first()).toBeVisible();
  expect(seen.at(-1)!.searchParams.has('fail')).toBe(false);
});

test('invalid values are not sent', async ({ page }) => {
  const seen = await setup(page);
  await page.goto('/?delay=abc&fail=200');
  await expect(page.getByTestId('product-card').first()).toBeVisible();
  await expect(page.getByTestId('sim-banner')).toHaveCount(0);
  expect(seen.every((u) => !u.searchParams.has('delay') && !u.searchParams.has('fail'))).toBe(true);
});

test('the Lab and the payment page are left out', async ({ page }) => {
  await setup(page);
  await page.goto('/?delay=100');
  await expect(page.getByTestId('sim-banner')).toBeVisible();
  await page.getByTestId('lab-footer-link').click();
  await expect(page).toHaveURL(/\/lab$/);
  await expect(page.getByTestId('sim-banner')).toHaveCount(0);
  await page.goto('/pay');
  await expect(page.getByTestId('sim-banner')).toHaveCount(0);
});

test('a delay above what the server allows is shown and sent as 5000', async ({ page }) => {
  const seen = await setup(page);
  await page.goto('/?delay=999999');
  await expect(page.getByTestId('sim-banner')).toHaveText(/delay 5000 ms/);
  await expect.poll(() => seen.length).toBeGreaterThan(0);
  expect(seen.every((u) => u.searchParams.get('delay') === '5000')).toBe(true);
});

test('the banner is also on the admin pages, where Turn off works', async ({ page }) => {
  await mockApi(page, { as: 'admin' });
  await page.goto('/admin?delay=100');
  await expect(page.getByTestId('sim-banner')).toBeVisible();
  await page.getByTestId('sim-off-btn').click();
  await expect(page.getByTestId('sim-banner')).toHaveCount(0);
});
