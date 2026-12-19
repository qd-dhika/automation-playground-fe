import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { mockApi } from './mockApi';

test('a guest can open the guide, which is written in English', async ({ page }) => {
  await mockApi(page);
  await page.goto('/guide');
  await expect(page).toHaveURL('/guide');
  const guide = page.getByTestId('panduan-page');
  await expect(guide).toHaveAttribute('lang', 'en');
  await expect(guide.getByRole('heading', { level: 1 })).toHaveText('Practice guide');
  const text = await guide.innerText();
  expect(text).not.toMatch(/\b(yang|dan|dengan|tidak|kamu|barang|klik|buka)\b/i);
});

test('the old Indonesian address still leads to the guide', async ({ page }) => {
  await mockApi(page);
  await page.goto('/panduan#api');
  await expect(page).toHaveURL('/guide#api');
  await expect(page.getByTestId('panduan-page')).toBeVisible();
});

for (const role of ['guest', 'user', 'admin'] as const) {
  test(`the header and footer lead a ${role} to the guide`, async ({ page }) => {
    await mockApi(page, { as: role });
    for (const area of ['navbar', 'footer']) {
      await page.goto('/');
      await page.getByTestId(area).getByTestId('panduan-link').click();
      await expect(page).toHaveURL('/guide');
      await expect(page.getByTestId('panduan-page')).toBeVisible();
    }
  });
}

test('the footer link opens the guide at its top', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await mockApi(page);
  await page.goto('/');
  await page.getByTestId('footer').getByTestId('panduan-link').click();
  await expect(page.getByTestId('panduan-page')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('the guide gives the demo accounts, the test cards and the API links', async ({ page }) => {
  await mockApi(page);
  await page.goto('/guide');
  const guide = page.getByTestId('panduan-page');
  for (const text of ['user@example.com', 'User123!', 'demo-admin@example.com', 'Demo123!', '4111 1111 1111 1111', '4000 0000 0000 0002', '4000 0000 0000 0044', '03:00 WIB']) {
    await expect(guide).toContainText(text);
  }
  await expect(guide.locator('a[href="/api/docs/"]')).toHaveAttribute('target', '_blank');
  await expect(guide.locator('a[href="/api/postman.json"]')).toBeVisible();
});

test('the guide never gives away the main admin', async ({ page }) => {
  await mockApi(page);
  await page.goto('/guide');
  const text = await page.getByTestId('panduan-page').innerText();
  expect(text).not.toMatch(/(?<!demo-)admin@example\.com/i);
  expect(text).not.toContain('Admin123');
});

/** All source except the guide itself, so that the guide cannot vouch for its own claims */
const source = (dir = 'src'): string =>
  readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.name !== 'Guide.tsx')
    .map((e) => (e.isDirectory() ? source(join(dir, e.name)) : readFileSync(join(dir, e.name), 'utf8')))
    .join('\n');

test('every test id and page the guide names exists', async ({ page }) => {
  await mockApi(page);
  await page.goto('/guide');
  const code = source();
  // Test ids built at run time, such as `shipping-option-${option.id}`
  const patterns = [...code.matchAll(/(?:data-testid|testId)=\{`([^`]+)`\}/g)]
    .map(([, template]) => template.split(/\$\{[^}]+\}/))
    .filter((parts) => parts.join('').length > 3 && parts[0] !== '')
    .map((parts) => new RegExp(`^${parts.join('[\\w<>-]+')}$`));
  const names = (kind: string) => page.locator(`[data-ref="${kind}"]`).allTextContents();

  const ids = await names('testid');
  expect(ids.length).toBeGreaterThan(40);
  const missing = ids.filter((id) => !code.includes(`"${id}"`) && !code.includes(`'${id}'`) && !patterns.some((p) => p.test(id)));
  expect([...new Set(missing)]).toEqual([]);

  const routes = await names('route');
  expect(routes.length).toBeGreaterThan(5);
  const app = readFileSync('src/App.tsx', 'utf8');
  expect([...new Set(routes.filter((route) => !app.includes(`path="${route}"`)))]).toEqual([]);
});

for (const width of [390, 1440]) {
  test(`the guide fits ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await mockApi(page);
    await page.goto('/guide');
    await expect(page.getByTestId('panduan-page')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    // Wide tables must not hide text either
    const cut = await page.locator('[data-testid="panduan-page"] :is(table, pre, h2, h3)').evaluateAll((elements) =>
      elements.filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth).map((el) => el.textContent));
    expect(cut).toEqual([]);
  });
}

test('the header keeps the logo, categories, guide and Lab links on one line at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await mockApi(page, { as: 'user' });
  await page.goto('/');
  const middle = async (id: string) => {
    const box = (await page.getByTestId('navbar').getByTestId(id).boundingBox())!;
    return box.y + box.height / 2;
  };
  const logo = await middle('navbar-logo');
  expect(Math.abs((await middle('category-menu-btn')) - logo)).toBeLessThan(8);
  expect(Math.abs((await middle('panduan-link')) - logo)).toBeLessThan(8);
  expect(Math.abs((await middle('lab-link')) - logo)).toBeLessThan(8);
});

test('the footer shows the version of this build', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await expect(page.getByTestId('footer').getByTestId('app-version')).toHaveText(/^v\d+\.\d+\.\d+( \(\w+\))?$/);
});
