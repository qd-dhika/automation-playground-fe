import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test('a guest can open the Lab from the header and the footer', async ({ page }) => {
  await mockApi(page);
  for (const [area, id] of [['navbar', 'lab-link'], ['footer', 'lab-footer-link']] as const) {
    await page.goto('/');
    await page.getByTestId(area).getByTestId(id).click();
    await expect(page).toHaveURL('/lab');
    await expect(page.getByTestId('lab-page')).toBeVisible();
  }
});

test('the Lab has three groups and every card explains its task', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  for (const group of ['interactions', 'structure', 'timing']) {
    const section = page.getByTestId(`lab-group-${group}`);
    await expect(section).toBeVisible();
    const cards = section.locator('article');
    expect(await cards.count(), group).toBeGreaterThan(0);
    for (const card of await cards.all()) {
      await expect(card.getByRole('heading', { level: 3 })).not.toBeEmpty();
      await expect(card.locator('p').first()).not.toBeEmpty();
    }
  }
});

test('an exercise can be opened by its address', async ({ page }) => {
  await mockApi(page);
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/lab#progress');
  await expect(page.getByTestId('lab-progress')).toBeInViewport();
});

test('exercise ids are unique and each card carries its own anchor', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  const ids = await page.locator('[data-testid^="lab-group-"] article').evaluateAll((els) => els.map((el) => el.id));
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ids) await expect(page.getByTestId(`lab-${id}`)).toHaveAttribute('id', id);
});

for (const width of [390, 1440]) {
  test(`the Lab fits ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await mockApi(page);
    await page.goto('/lab');
    await expect(page.getByTestId('lab-page')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}
