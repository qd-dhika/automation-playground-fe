import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test('drag the item into a zone, then reset', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  const card = page.getByTestId('lab-drag-drop');
  await expect(card.getByTestId('lab-drag-drop-result')).toHaveText('Not dropped yet');
  await card.getByTestId('lab-drag-drop-item').dragTo(card.getByTestId('lab-drag-drop-zone-a'));
  await expect(card.getByTestId('lab-drag-drop-result')).toHaveText('Dropped in Zone A');
  await expect(card.getByTestId('lab-drag-drop-zone-a').getByTestId('lab-drag-drop-item')).toBeVisible();
  await card.getByTestId('lab-drag-drop-item').dragTo(card.getByTestId('lab-drag-drop-zone-b'));
  await expect(card.getByTestId('lab-drag-drop-result')).toHaveText('Dropped in Zone B');
  await card.getByTestId('lab-drag-drop-reset').click();
  await expect(card.getByTestId('lab-drag-drop-result')).toHaveText('Not dropped yet');
});

test('the slider follows fill, keyboard and the preset buttons', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  const card = page.getByTestId('lab-slider');
  const slider = card.getByRole('slider');
  await expect(card.getByTestId('lab-slider-value')).toHaveText('0');
  await slider.fill('70');
  await expect(card.getByTestId('lab-slider-value')).toHaveText('70');
  await slider.press('ArrowRight');
  await expect(card.getByTestId('lab-slider-value')).toHaveText('71');
  await card.getByRole('button', { name: 'Set to 100' }).click();
  await expect(card.getByTestId('lab-slider-value')).toHaveText('100');
  await expect(slider).toHaveValue('100');
  await card.getByRole('button', { name: 'Set to 50' }).click();
  await expect(card.getByTestId('lab-slider-value')).toHaveText('50');
});

test('pick a date, move between months and close with Escape', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  const card = page.getByTestId('lab-date-picker');
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const monthName = (d: Date) => d.toLocaleString('en-US', { month: 'long', year: 'numeric' });

  await expect(card.getByTestId('lab-date-picker-value')).toHaveText('No date chosen');
  await card.getByLabel('Date', { exact: true }).click();
  const popup = card.getByRole('dialog');
  await expect(popup).toBeVisible();
  await expect(popup.getByTestId('lab-date-picker-month')).toHaveText(monthName(now));
  await popup.getByRole('button', { name: new RegExp(`^15 ${now.toLocaleString('en-US', { month: 'long' })} ${now.getFullYear()}$`) }).click();
  await expect(popup).toBeHidden();
  const expected = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-15`;
  await expect(card.getByLabel('Date', { exact: true })).toHaveValue(expected);
  await expect(card.getByTestId('lab-date-picker-value')).toHaveText(expected);

  // Next month, then Escape leaves the choice unchanged
  await card.getByLabel('Date', { exact: true }).click();
  await popup.getByRole('button', { name: 'Next month' }).click();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  await expect(popup.getByTestId('lab-date-picker-month')).toHaveText(monthName(next));
  await popup.getByRole('button', { name: 'Previous month' }).click();
  await expect(popup.getByTestId('lab-date-picker-month')).toHaveText(monthName(now));
  await page.keyboard.press('Escape');
  await expect(popup).toBeHidden();
  await expect(card.getByTestId('lab-date-picker-value')).toHaveText(expected);
});

test('the tooltip shows after a short delay on hover and on focus', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  const card = page.getByTestId('lab-hover-tooltip');
  const target = card.getByTestId('lab-hover-tooltip-target');
  await expect(card.getByRole('tooltip')).toHaveCount(0);
  await target.hover();
  await expect(card.getByRole('tooltip')).toBeVisible();
  await expect(card.getByTestId('lab-hover-tooltip-text')).toHaveText('Saved to your drafts');
  await expect(target).toHaveAccessibleDescription('Saved to your drafts');
  await page.mouse.move(0, 0);
  await expect(card.getByRole('tooltip')).toHaveCount(0);
  await target.focus();
  await expect(card.getByRole('tooltip')).toBeVisible();
  await target.blur();
  await expect(card.getByRole('tooltip')).toHaveCount(0);
});

test('alert, confirm and prompt report what the user did', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  const card = page.getByTestId('lab-dialogs');
  const result = card.getByTestId('lab-dialogs-result');

  page.once('dialog', (d) => { expect(d.type()).toBe('alert'); void d.accept(); });
  await card.getByTestId('lab-dialogs-alert').click();
  await expect(result).toHaveText('Alert closed');

  page.once('dialog', (d) => { expect(d.type()).toBe('confirm'); void d.accept(); });
  await card.getByTestId('lab-dialogs-confirm').click();
  await expect(result).toHaveText('Confirm: accepted');
  page.once('dialog', (d) => void d.dismiss());
  await card.getByTestId('lab-dialogs-confirm').click();
  await expect(result).toHaveText('Confirm: dismissed');

  page.once('dialog', (d) => { expect(d.type()).toBe('prompt'); void d.accept('Ada'); });
  await card.getByTestId('lab-dialogs-prompt').click();
  await expect(result).toHaveText('Prompt: Ada');
  page.once('dialog', (d) => void d.dismiss());
  await card.getByTestId('lab-dialogs-prompt').click();
  await expect(result).toHaveText('Prompt: cancelled');
});

test('the link and the button both open the Lab popup page', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  const card = page.getByTestId('lab-new-window');
  for (const id of ['lab-new-window-link', 'lab-new-window-button']) {
    const popupPromise = page.waitForEvent('popup');
    await card.getByTestId(id).click();
    const popup = await popupPromise;
    await expect(popup).toHaveURL(/\/lab\/popup$/);
    await expect(popup.getByRole('heading', { name: 'Lab popup' })).toBeVisible();
    await expect(popup.getByTestId('lab-popup-page')).toContainText('Opened from the Lab');
    const closed = popup.waitForEvent('close');
    await popup.getByTestId('lab-popup-close').click();
    await closed;
  }
});
