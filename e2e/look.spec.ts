import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test('page uses the warm background and the Figtree font', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 247, 242)');
  await expect(page.locator('body')).toHaveCSS('font-family', /Figtree/);
});

test('no gradient anywhere', async ({ page }) => {
  await mockApi(page);
  for (const path of ['/', '/login', '/register']) {
    await page.goto(path);
    await page.getByTestId('navbar').waitFor();
    const count = await page.evaluate(
      () => [...document.querySelectorAll('*')].filter((el) => getComputedStyle(el).backgroundImage.includes('gradient')).length,
    );
    expect(count, path).toBe(0);
  }
});
