import { expect, test } from '@playwright/test';
import { mockApi, type MockReview } from './mockApi';

const review = (n: number, over: Partial<MockReview> = {}): MockReview => ({
  id: `rev-${n}`, productId: 'prod-1', userId: `other-${n}`, author: `Person ${n}`.replace(/(\w+) (\d)/, '$1 P.'),
  rating: ((n - 1) % 5) + 1, title: `Title ${n}`, body: `Body number ${n}`,
  createdAt: `2026-02-${String(n).padStart(2, '0')}T10:00:00.000Z`, ...over,
});
const mine = (over: Partial<MockReview> = {}) => review(50, { userId: 'u-1', author: 'Regular U.', rating: 4, title: 'Mine', body: 'My own words', ...over });

test('a guest sees the summary, the reviews and a prompt to log in, but no form', async ({ page }) => {
  await mockApi(page, { reviews: [review(1, { rating: 5 }), review(2, { rating: 4 })] });
  await page.goto('/products/prod-1');
  await expect(page.getByTestId('review-average')).toHaveText('4.5');
  await expect(page.getByTestId('review-count')).toHaveText('2 reviews');
  await expect(page.getByTestId('review-distribution-5')).toContainText('1');
  await expect(page.getByTestId('review-distribution-3')).toContainText('0');
  await expect(page.getByTestId('review-item')).toHaveCount(2);
  await expect(page.getByTestId('review-item-author').first()).toHaveText(/^\w+ P\.$/);
  await expect(page.getByTestId('review-form')).toHaveCount(0);
  await page.getByTestId('review-login-prompt').getByRole('link', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test('a product without reviews shows the empty state', async ({ page }) => {
  await mockApi(page);
  await page.goto('/products/prod-1');
  await expect(page.getByTestId('review-empty')).toHaveText('No reviews yet');
  await expect(page.getByTestId('review-average')).toHaveText('–');
  await expect(page.getByTestId('review-sort')).toHaveCount(0);
});

test('stars are read aloud with their value', async ({ page }) => {
  await mockApi(page, { reviews: [review(1, { rating: 4 })] });
  await page.goto('/products/prod-1');
  await expect(page.getByTestId('review-item-rating').getByRole('img')).toHaveAccessibleName('Rated 4 out of 5');
  await expect(page.getByTestId('product-detail-rating').getByRole('img')).toHaveAccessibleName('Rated 4 out of 5');
});

test('a logged in user posts a review and then sees Edit and Delete instead of the form', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.goto('/products/prod-1');
  await expect(page.getByTestId('review-login-prompt')).toHaveCount(0);
  await expect(page.getByRole('radio', { name: '1 star', exact: true })).toBeAttached();
  await page.getByRole('radio', { name: '4 stars' }).check();
  await page.getByTestId('review-title-input').fill('Nice one');
  await page.getByTestId('review-body-input').fill('Does what it says');
  await page.getByTestId('review-submit-btn').click();

  await expect(page.getByTestId('toast')).toContainText('Thanks for your review');
  await expect(page.getByTestId('review-item')).toHaveCount(1);
  await expect(page.getByTestId('review-item-title')).toHaveText('Nice one');
  await expect(page.getByTestId('review-item-body')).toHaveText('Does what it says');
  await expect(page.getByTestId('review-item-author')).toHaveText('Regular U.');
  await expect(page.getByTestId('review-average')).toHaveText('4.0');
  await expect(page.getByTestId('review-count')).toHaveText('1 review');
  await expect(page.getByTestId('review-form')).toHaveCount(0);
  await expect(page.getByTestId('review-edit-btn')).toBeVisible();
  await expect(page.getByTestId('review-delete-btn')).toBeVisible();
});

test('the form names what is missing', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.goto('/products/prod-1');
  await page.getByTestId('review-submit-btn').click();
  await expect(page.getByTestId('review-rating-error')).toHaveText('Choose a rating from 1 to 5');
  await expect(page.getByTestId('review-body-error')).toHaveText('Write a review');
  await page.getByTestId('review-title-input').fill('x'.repeat(81));
  await page.getByTestId('review-submit-btn').click();
  await expect(page.getByTestId('review-title-error')).toHaveText('Title must be at most 80 characters');
  await expect(page.getByTestId('review-item')).toHaveCount(0);
});

test('a second review of the same product is refused with the server message', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.route('**/api/products/prod-1/reviews', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({ status: 409, json: { error: 'You already reviewed this product' } })
      : route.fallback());
  await page.goto('/products/prod-1');
  await page.getByRole('radio', { name: '5 stars' }).check();
  await page.getByTestId('review-body-input').fill('Again');
  await page.getByTestId('review-submit-btn').click();
  await expect(page.getByTestId('review-error')).toHaveText('You already reviewed this product');
});

test('the author edits their review', async ({ page }) => {
  await mockApi(page, { as: 'user', reviews: [review(1), mine()] });
  await page.goto('/products/prod-1');
  await expect(page.getByTestId('review-form')).toHaveCount(0);
  await expect(page.getByTestId('review-edit-btn')).toHaveCount(1);
  await page.getByTestId('review-edit-btn').click();
  await expect(page.getByTestId('review-body-input')).toHaveValue('My own words');
  await expect(page.getByRole('radio', { name: '4 stars' })).toBeChecked();
  await page.getByRole('radio', { name: '2 stars' }).check();
  await page.getByTestId('review-body-input').fill('Changed my mind');
  await page.getByTestId('review-submit-btn').click();
  await expect(page.getByTestId('toast')).toContainText('Review updated');
  await expect(page.getByText('Changed my mind')).toBeVisible();
  await expect(page.getByTestId('review-form')).toHaveCount(0);
  await expect(page.getByTestId('review-count')).toHaveText('2 reviews');
});

test('deleting asks first, and only the confirmed delete removes the review', async ({ page }) => {
  await mockApi(page, { as: 'user', reviews: [mine()] });
  await page.goto('/products/prod-1');
  await page.getByTestId('review-delete-btn').click();
  await page.getByTestId('confirm-cancel-btn').click();
  await expect(page.getByTestId('review-item')).toHaveCount(1);

  await page.getByTestId('review-delete-btn').click();
  await page.getByTestId('confirm-ok-btn').click();
  await expect(page.getByTestId('toast')).toContainText('Review deleted');
  await expect(page.getByTestId('review-empty')).toBeVisible();
  await expect(page.getByTestId('review-form')).toBeVisible();
});

test('reviews can be sorted and paged', async ({ page }) => {
  await mockApi(page, { reviews: Array.from({ length: 7 }, (_, i) => review(i + 1)) });
  await page.goto('/products/prod-1');
  await expect(page.getByTestId('review-item')).toHaveCount(5);
  await expect(page.getByTestId('review-page-info')).toHaveText('Page 1 of 2');
  await expect(page.getByTestId('review-prev-btn')).toBeDisabled();
  await expect(page.getByTestId('review-item-title').first()).toHaveText('Title 7');

  await page.getByTestId('review-next-btn').click();
  await expect(page.getByTestId('review-page-info')).toHaveText('Page 2 of 2');
  await expect(page.getByTestId('review-item')).toHaveCount(2);
  await expect(page.getByTestId('review-next-btn')).toBeDisabled();

  await page.getByTestId('review-sort').selectOption('highest');
  await expect(page.getByTestId('review-page-info')).toHaveText('Page 1 of 2');
  await expect(page.getByTestId('review-item-rating').first().getByRole('img')).toHaveAccessibleName('Rated 5 out of 5');
  await page.getByTestId('review-sort').selectOption('lowest');
  await expect(page.getByTestId('review-item-rating').first().getByRole('img')).toHaveAccessibleName('Rated 1 out of 5');
});

test('product cards show the rating and the list can be filtered and sorted by it', async ({ page }) => {
  await mockApi(page, {
    reviews: [
      review(1, { productId: 'prod-1', rating: 5 }),
      review(2, { productId: 'prod-2', rating: 2 }),
      review(3, { productId: 'prod-3', rating: 4 }),
    ],
  });
  await page.goto('/');
  await expect(page.getByTestId('product-card-prod-1-rating')).toContainText('5.0 (1)');
  await expect(page.getByTestId('product-card-prod-1-rating').getByRole('img')).toHaveAccessibleName('Rated 5 out of 5');
  await expect(page.getByTestId('product-card-prod-4-rating')).toHaveText('No reviews yet');

  await page.getByTestId('rating-filter').selectOption('4');
  await expect(page).toHaveURL(/rating=4/);
  await expect(page.getByTestId('product-card')).toHaveCount(2);

  await page.reload();
  await expect(page.getByTestId('rating-filter')).toHaveValue('4');
  await expect(page.getByTestId('product-card')).toHaveCount(2);

  await page.getByTestId('filters-reset').click();
  await expect(page).not.toHaveURL(/rating=/);
  await page.getByTestId('sort-select').selectOption('rating');
  await expect(page).toHaveURL(/sort=rating/);
  await expect(page.getByTestId('product-card-link').first()).toBeVisible();
  await expect(page.getByTestId('product-card').first().getByTestId('product-card-prod-1-rating')).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the reviews section does not overflow sideways', async ({ page }) => {
    await mockApi(page, { as: 'user', reviews: [review(1, { body: 'w'.repeat(200) }), review(2)] });
    await page.goto('/products/prod-1');
    await expect(page.getByTestId('review-form')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
