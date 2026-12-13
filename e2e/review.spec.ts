import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test('a page past the end of a one-page list leads back to page 1', async ({ page }) => {
  await mockApi(page);
  await page.goto('/?q=Keyboard&page=2');
  await page.getByTestId('first-page-btn').click();
  await expect(page).toHaveURL(/\/\?q=Keyboard$/);
  await expect(page.getByTestId('product-card')).toHaveCount(1);
});

test('the category button closes its own menu with a mouse', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await page.getByTestId('category-menu-btn').click();
  await expect(page.getByTestId('category-menu')).toBeVisible();
  await page.getByTestId('category-menu-btn').click();
  await expect(page.getByTestId('category-menu')).toBeHidden();
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('tapping the category button opens and closes the menu', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    await page.getByTestId('category-menu-btn').tap();
    await expect(page.getByTestId('category-menu')).toBeVisible();
    await page.getByTestId('category-menu-btn').tap();
    await expect(page.getByTestId('category-menu')).toBeHidden();
  });
});
