import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test.beforeEach(async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
});

test('delayed element: the message is not in the DOM until 3 seconds after Start', async ({ page }) => {
  const card = page.getByTestId('lab-delayed-element');
  await expect(card.getByTestId('lab-delayed-element-message')).toHaveCount(0);
  await card.getByTestId('lab-delayed-element-start').click();
  await expect(card.getByTestId('lab-delayed-element-message')).toHaveCount(0);
  await expect(card.getByTestId('lab-delayed-element-message')).toHaveText('Hello after 3 seconds', { timeout: 6_000 });
});

test('delayed element: the hidden element exists at once but is only visible 2 seconds after Reveal', async ({ page }) => {
  const card = page.getByTestId('lab-delayed-element');
  const hidden = card.getByTestId('lab-delayed-element-hidden');
  await expect(hidden).toHaveCount(1);
  await expect(hidden).toBeHidden();
  await card.getByTestId('lab-delayed-element-reveal').click();
  await expect(hidden).toBeHidden();
  await expect(hidden).toBeVisible({ timeout: 5_000 });
});

test('infinite scroll: starts with 10 items and loads 10 more each time the box is scrolled down, up to 50', async ({ page }) => {
  const card = page.getByTestId('lab-infinite-scroll');
  const box = card.getByTestId('lab-infinite-scroll-box');
  const count = card.getByTestId('lab-infinite-scroll-count');
  await expect(card.getByTestId('lab-infinite-scroll-item')).toHaveCount(10);
  await expect(count).toHaveText('10');
  await expect(card.getByTestId('lab-infinite-scroll-end')).toHaveCount(0);

  await box.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await expect(card.getByTestId('lab-infinite-scroll-loading')).toBeVisible();
  await expect(count).toHaveText('20');

  await expect(async () => {
    await box.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await expect(card.getByTestId('lab-infinite-scroll-end')).toHaveText('No more items', { timeout: 500 });
  }).toPass({ timeout: 15_000 });
  await expect(count).toHaveText('50');
  await expect(card.getByTestId('lab-infinite-scroll-item')).toHaveCount(50);
  await expect(card.getByTestId('lab-infinite-scroll-item').last()).toHaveText('Item 50');
  await expect(card.getByTestId('lab-infinite-scroll-loading')).toHaveCount(0);
});

test('progress: goes Idle, Working, Done over 5 seconds and can be reset', async ({ page }) => {
  const card = page.getByTestId('lab-progress');
  const status = card.getByTestId('lab-progress-status');
  const bar = card.getByTestId('lab-progress-bar');
  const start = card.getByTestId('lab-progress-start');
  await expect(status).toHaveText('Idle');
  await expect(bar).toHaveAttribute('role', 'progressbar');
  await expect(bar).toHaveAttribute('aria-valuenow', '0');
  await expect(bar).toHaveAttribute('aria-valuemin', '0');
  await expect(bar).toHaveAttribute('aria-valuemax', '100');

  await start.click();
  await expect(start).toBeDisabled();
  await expect(status).toHaveText('Working 40%', { timeout: 4_000 });
  await expect(bar).toHaveAttribute('aria-valuenow', '40');
  await expect(status).toHaveText('Done', { timeout: 6_000 });
  await expect(bar).toHaveAttribute('aria-valuenow', '100');
  await expect(start).toBeEnabled();

  await card.getByRole('button', { name: 'Reset' }).click();
  await expect(status).toHaveText('Idle');
  await expect(bar).toHaveAttribute('aria-valuenow', '0');
});

test('progress: Reset while running stops it', async ({ page }) => {
  const card = page.getByTestId('lab-progress');
  await card.getByTestId('lab-progress-start').click();
  await expect(card.getByTestId('lab-progress-status')).toHaveText(/^Working/);
  await card.getByRole('button', { name: 'Reset' }).click();
  await expect(card.getByTestId('lab-progress-status')).toHaveText('Idle');
  await expect(card.getByTestId('lab-progress-start')).toBeEnabled();
  // It must stay idle, not carry on behind the learner's back
  await page.waitForTimeout(700);
  await expect(card.getByTestId('lab-progress-status')).toHaveText('Idle');
});

test('counting text: counts 1 to 5, shows Ready, and only then enables Continue', async ({ page }) => {
  const card = page.getByTestId('lab-counting-text');
  const value = card.getByTestId('lab-counting-text-value');
  const next = card.getByTestId('lab-counting-text-continue');
  await expect(next).toBeDisabled();
  await card.getByTestId('lab-counting-text-start').click();
  for (const n of ['1', '2', '3', '4', '5']) {
    await expect(value).toHaveText(n, { timeout: 3_000 });
    await expect(next).toBeDisabled();
  }
  await expect(value).toHaveText('Ready', { timeout: 3_000 });
  await expect(next).toBeEnabled();
  await next.click();
  await expect(card.getByTestId('lab-counting-text-result')).toHaveText('Continued');
});

test('moving button: after it stops, a click catches it', async ({ page }) => {
  const card = page.getByTestId('lab-moving-button');
  const target = card.getByTestId('lab-moving-button-target');
  await expect(card.getByTestId('lab-moving-button-result')).toHaveCount(0);
  await card.getByTestId('lab-moving-button-start').click();
  // Playwright waits for the button to be stable before it clicks
  await target.click({ timeout: 5_000 });
  await expect(card.getByTestId('lab-moving-button-result')).toHaveText('Caught it');
});

test('moving button: it really moves, then stays still', async ({ page }) => {
  const card = page.getByTestId('lab-moving-button');
  const target = card.getByTestId('lab-moving-button-target');
  const x = async () => (await target.boundingBox())!.x;
  const before = await x();
  await card.getByTestId('lab-moving-button-start').click();
  await expect.poll(x, { timeout: 3_000 }).toBeGreaterThan(before + 20);
  await page.waitForTimeout(2_300);
  const end = await x();
  await page.waitForTimeout(300);
  expect(await x()).toBe(end);
});

test('moving button: with reduced motion it jumps to the end at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const card = page.getByTestId('lab-moving-button');
  const target = card.getByTestId('lab-moving-button-target');
  const before = (await target.boundingBox())!.x;
  await card.getByTestId('lab-moving-button-start').click();
  await expect.poll(async () => (await target.boundingBox())!.x).toBeGreaterThan(before + 20);
  const end = (await target.boundingBox())!.x;
  await page.waitForTimeout(200);
  expect((await target.boundingBox())!.x).toBe(end);
  await target.click();
  await expect(card.getByTestId('lab-moving-button-result')).toHaveText('Caught it');
});

test('the timing cards fit 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/lab');
  await expect(page.getByTestId('lab-moving-button')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});
