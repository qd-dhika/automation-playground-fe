import { expect, test, type Page } from '@playwright/test';
import { mockApi } from './mockApi';

/** Collects the DELETE calls, so "nothing was deleted" can be checked */
function deletions(page: Page) {
  const urls: string[] = [];
  page.on('request', (r) => { if (r.method() === 'DELETE') urls.push(new URL(r.url()).pathname); });
  return urls;
}

test('adding to cart shows a toast that leaves on its own', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.goto('/products/prod-1');
  await page.getByTestId('add-to-cart-btn').click();
  await expect(page.getByTestId('toast')).toContainText('Added to cart');
  await expect(page.getByTestId('add-to-cart-message')).toBeVisible();
  await expect(page.getByTestId('toast')).toHaveCount(0, { timeout: 5000 });
});

const guarded = [
  { name: 'a cart item', as: 'user', path: '/cart', button: 'cart-item-remove', url: '/api/cart/item-1' },
  { name: 'a product', as: 'admin', path: '/admin/products', button: 'admin-product-delete-btn', url: '/api/admin/products/prod-1' },
  { name: 'a user', as: 'admin', path: '/admin/users', button: 'admin-user-delete-btn-u-2', url: '/api/admin/users/u-2' },
] as const;

for (const { name, as, path, button, url } of guarded) {
  test(`removing ${name} can be cancelled by button, Escape and overlay click`, async ({ page }) => {
    await mockApi(page, { as });
    const sent = deletions(page);
    await page.goto(path);
    const dialog = page.getByTestId('confirm-dialog');
    const cancels = [
      () => page.getByTestId('confirm-cancel-btn').click(),
      () => page.keyboard.press('Escape'),
      () => page.mouse.click(5, 5),
    ];
    for (const cancel of cancels) {
      await page.getByTestId(button).first().click();
      await expect(dialog).toBeVisible();
      await cancel();
      await expect(dialog).toHaveCount(0);
    }
    expect(sent).toEqual([]);
  });

  test(`removing ${name} happens once it is confirmed`, async ({ page }) => {
    await mockApi(page, { as });
    const sent = deletions(page);
    await page.goto(path);
    await page.getByTestId(button).first().click();
    await page.getByTestId('confirm-ok-btn').click();
    await expect(page.getByTestId('confirm-dialog')).toHaveCount(0);
    await expect.poll(() => sent).toEqual([url]);
  });
}

test('removing a cart item shows a toast', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.goto('/cart');
  await page.getByTestId('cart-item-remove').click();
  await page.getByTestId('confirm-ok-btn').click();
  await expect(page.getByTestId('toast')).toContainText('Removed from cart');
});

test('saving the profile shows a toast', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.goto('/profile');
  await page.getByTestId('edit-profile-btn').click();
  await expect(page.getByTestId('toast')).toContainText('Profile saved');
  await expect(page.getByTestId('edit-profile-success')).toBeVisible();
});

const png = { name: 'me.png', mimeType: 'image/png', buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47]) };

/** Counts avatar uploads; `reply` overrides what the mock would answer */
async function avatarUploads(page: Page, reply?: { status: number; json: object }) {
  const types: string[] = [];
  await page.route('**/api/profile/avatar', (route) => {
    types.push(route.request().headers()['content-type']);
    return reply ? route.fulfill(reply) : route.fallback();
  });
  return types;
}

test('a new avatar is uploaded and shown, and unsaved edits stay', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  const types = await avatarUploads(page);
  await page.goto('/profile');
  const avatar = page.getByTestId('profile-avatar');
  await expect(avatar).toHaveText('R');
  await page.getByTestId('edit-name-input').fill('Not saved yet');
  await page.getByTestId('avatar-input').setInputFiles(png);
  await expect(avatar.locator('img')).toHaveAttribute('src', '/favicon.svg');
  await expect(page.getByTestId('edit-name-input')).toHaveValue('Not saved yet');
  expect(types).toEqual(['image/png']);
});

const rejected = [
  { name: 'a text file', file: { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') }, message: 'Only JPG, PNG or WebP images are allowed' },
  { name: 'a 3 MB image', file: { ...png, buffer: Buffer.alloc(3 * 1024 * 1024) }, message: 'Image must be 2 MB or smaller' },
];

for (const { name, file, message } of rejected) {
  test(`${name} is refused before it is uploaded`, async ({ page }) => {
    await mockApi(page, { as: 'user' });
    const types = await avatarUploads(page);
    await page.goto('/profile');
    await page.getByTestId('avatar-input').setInputFiles(file);
    await expect(page.getByTestId('avatar-error')).toHaveText(message);
    expect(types).toEqual([]);
  });
}

test('an upload refused by the server keeps the old avatar', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.route('**/api/profile', (route) =>
    route.fulfill({ json: { data: { id: 'u-1', name: 'Regular User', email: 'user@example.com', role: 'user', avatarUrl: '/favicon.svg' } } }));
  await avatarUploads(page, { status: 400, json: { error: 'File is not an image' } });
  await page.goto('/profile');
  await page.getByTestId('avatar-input').setInputFiles(png);
  await expect(page.getByTestId('avatar-error')).toHaveText('File is not an image');
  await expect(page.getByTestId('profile-avatar').locator('img')).toHaveAttribute('src', '/favicon.svg');
});

test('the register page opens the terms in a new tab', async ({ page }) => {
  await mockApi(page);
  await page.goto('/register');
  const link = page.getByTestId('terms-link');
  await expect(link).toHaveAttribute('target', '_blank');
  const [terms] = await Promise.all([page.waitForEvent('popup'), link.click()]);
  await expect(terms.getByTestId('terms-page')).toBeVisible();
});

test('the footer links to the API docs in a new tab', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  const link = page.getByTestId('api-docs-link');
  await expect(link).toHaveAttribute('href', '/api/docs/');
  await expect(link).toHaveAttribute('target', '_blank');
});
