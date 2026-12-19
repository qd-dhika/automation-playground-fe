import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test('shadow DOM: type a name, greet, and tick the checkbox in the nested root', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  const card = page.getByTestId('lab-shadow-dom');
  await expect(card.getByTestId('lab-shadow-dom-host')).toBeVisible();
  // getByTestId pierces open shadow roots
  await card.getByTestId('lab-shadow-dom-input').fill('Ana');
  await card.getByTestId('lab-shadow-dom-button').click();
  await expect(card.getByTestId('lab-shadow-dom-result')).toHaveText('Hello, Ana');
  const box = card.getByTestId('lab-shadow-dom-checkbox');
  await box.check();
  await expect(box).toBeChecked();
  await expect(card.getByLabel('Remember me')).toBeChecked();
});

test('nested iframes: reach the input two frames deep', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  const outer = page.frameLocator('[data-testid="lab-nested-iframes-outer"]');
  await expect(outer.getByTestId('lab-frame-title')).toHaveText('Frame level 1');
  const inner = outer.frameLocator('[data-testid="lab-nested-iframes-inner"]');
  await expect(inner.getByTestId('lab-frame-title')).toHaveText('Frame level 2');
  await inner.getByTestId('lab-frame-input').fill('hi there');
  await inner.getByTestId('lab-frame-button').click();
  await expect(inner.getByTestId('lab-frame-result')).toHaveText('Received: hi there');
});

test('nested iframes: unknown level and no scrollbars at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockApi(page);
  await page.goto('/lab/frame/9');
  await expect(page.getByText('Unknown frame')).toBeVisible();
  await page.goto('/lab');
  const frame = page.getByTestId('lab-nested-iframes-outer');
  await expect(frame).toHaveAttribute('title', /.+/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  const handle = await frame.elementHandle();
  const inner = await (await handle!.contentFrame())!.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(inner).toBeLessThanOrEqual(0);
});

test('random ids: role and name locators survive a shuffle, hard-coded ids do not', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  const card = page.getByTestId('lab-random-ids');
  const idOf = () => card.getByRole('button', { name: 'Add Coffee Maker' }).getAttribute('id');
  const before = await idOf();
  expect(before).toMatch(/^btn-[a-z0-9]{6}$/);
  await card.getByTestId('lab-random-ids-shuffle').click();
  await expect.poll(idOf).not.toBe(before);
  await expect(card.locator(`#${before}`)).toHaveCount(0);
  await expect(card.locator('tr[data-name="Coffee Maker"]')).toHaveCount(1);
  await card.getByRole('button', { name: 'Add Coffee Maker' }).click();
  await expect(card.getByTestId('lab-random-ids-result')).toHaveText('Added Coffee Maker');
});

test('file upload: shows name, size, type and preview, then clears', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  const card = page.getByTestId('lab-file-upload');
  const requests: string[] = [];
  page.on('request', (r) => { if (r.method() !== 'GET') requests.push(r.url()); });
  await card.getByTestId('lab-file-upload-input').setInputFiles({ name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('x'.repeat(150)) });
  await expect(card.getByTestId('lab-file-upload-name')).toHaveText('note.txt');
  await expect(card.getByTestId('lab-file-upload-size')).toHaveText('150');
  await expect(card.getByTestId('lab-file-upload-type')).toHaveText('text/plain');
  await expect(card.getByTestId('lab-file-upload-preview')).toHaveText('x'.repeat(100));
  await card.getByRole('button', { name: 'Clear' }).click();
  await expect(card.getByTestId('lab-file-upload-name')).toHaveCount(0);
  expect(requests).toEqual([]);
});

test('file upload: several files are listed', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  const card = page.getByTestId('lab-file-upload');
  await card.getByTestId('lab-file-upload-input').setInputFiles([
    { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('aaa') },
    { name: 'b.png', mimeType: 'image/png', buffer: Buffer.from([1, 2, 3, 4]) },
  ]);
  await expect(card.getByTestId('lab-file-upload-name')).toHaveText(['a.txt', 'b.png']);
  await expect(card.getByTestId('lab-file-upload-size')).toHaveText(['3', '4']);
  await expect(card.getByTestId('lab-file-upload-preview')).toHaveCount(1);
});

test('file upload: a file dropped on the drop area is read', async ({ page }) => {
  await mockApi(page);
  await page.goto('/lab');
  const card = page.getByTestId('lab-file-upload');
  const data = await page.evaluateHandle(() => {
    const dt = new DataTransfer();
    dt.items.add(new File(['dropped'], 'drop.txt', { type: 'text/plain' }));
    return dt;
  });
  await card.getByTestId('lab-file-upload-drop').dispatchEvent('drop', { dataTransfer: data });
  await expect(card.getByTestId('lab-file-upload-name')).toHaveText('drop.txt');
  await expect(card.getByTestId('lab-file-upload-preview')).toHaveText('dropped');
});
