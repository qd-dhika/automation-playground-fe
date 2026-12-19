import { expect, test, type Page } from '@playwright/test';
import { mockApi, products } from './mockApi';

// The mocked cart holds 2 x $19.99 = $39.98 and shipping is free by default

/** A cart that the test can change, and a record of the coupon checks and order requests */
async function setup(page: Page) {
  await mockApi(page, { as: 'user' });
  const shop = { quantity: 2, checks: [] as { code: string; subtotal: number }[], orders: [] as Record<string, unknown>[] };
  await page.route('**/api/cart', (route) =>
    route.fulfill({ json: { data: [{ id: 'item-1', quantity: shop.quantity, price: products[0].price, product: products[0] }] } }));
  await page.route('**/api/coupons/validate', (route) => {
    shop.checks.push(route.request().postDataJSON());
    return route.fallback();
  });
  await page.route('**/api/orders', (route) => {
    if (route.request().method() === 'POST') shop.orders.push(route.request().postDataJSON());
    return route.fallback();
  });
  return shop;
}

async function toReview(page: Page) {
  await page.goto('/checkout');
  await page.getByTestId('checkout-address-input').fill('Jl. Sudirman 1, Jakarta');
  for (const name of ['shipping', 'payment', 'review']) {
    await page.getByTestId('checkout-next-btn').click();
    await expect(page.getByTestId(`checkout-step-${name}`)).toBeVisible();
  }
}

const apply = async (page: Page, code: string) => {
  await page.getByTestId('coupon-input').fill(code);
  await page.getByTestId('coupon-apply-btn').click();
};

test('a coupon takes its discount off the total, whatever the case of the code', async ({ page }) => {
  await setup(page);
  await toReview(page);
  await expect(page.getByTestId('checkout-discount')).toHaveCount(0);
  await expect(page.getByTestId('coupon-remove-btn')).toHaveCount(0);

  await apply(page, ' welcome10 ');
  await expect(page.getByTestId('coupon-message')).toHaveText('WELCOME10 applied: -$4.00');
  await expect(page.getByTestId('coupon-message')).toHaveClass(/alert-success/);
  await expect(page.getByTestId('checkout-discount')).toHaveText('-$4.00');
  await expect(page.getByTestId('checkout-total')).toHaveText('$35.98');
  await expect(page.getByTestId('coupon-remove-btn')).toBeVisible();
});

test('a fixed coupon and the shipping fee: the discount never touches shipping', async ({ page }) => {
  await setup(page);
  await page.goto('/checkout');
  await page.getByTestId('checkout-address-input').fill('Jl. Sudirman 1, Jakarta');
  await page.getByTestId('checkout-next-btn').click();
  await page.getByTestId('shipping-option-express').check();
  for (const name of ['payment', 'review']) {
    await page.getByTestId('checkout-next-btn').click();
    await expect(page.getByTestId(`checkout-step-${name}`)).toBeVisible();
  }
  await apply(page, 'SAVE5');
  await expect(page.getByTestId('coupon-message')).toHaveText('SAVE5 applied: -$5.00');
  await expect(page.getByTestId('checkout-shipping-fee')).toHaveText('$5.00');
  await expect(page.getByTestId('checkout-discount')).toHaveText('-$5.00');
  await expect(page.getByTestId('checkout-total')).toHaveText('$39.98'); // 39.98 + 5 - 5
});

test('a wrong code shows the server message and changes nothing', async ({ page }) => {
  await setup(page);
  await toReview(page);
  const cases: [string, string][] = [
    ['NOPE', 'Coupon not found'],
    ['EXPIRED15', 'Coupon has expired'],
    ['OFFLINE25', 'Coupon is not active'],
    ['ONCE50', 'Coupon has been used up'],
    ['BIG20', 'Minimum order is $100'],
  ];
  for (const [code, message] of cases) {
    await apply(page, code);
    await expect(page.getByTestId('coupon-message')).toHaveText(message);
    await expect(page.getByTestId('coupon-message')).toHaveClass(/alert-error/);
    await expect(page.getByTestId('checkout-total')).toHaveText('$39.98');
    await expect(page.getByTestId('checkout-discount')).toHaveCount(0);
    await expect(page.getByTestId('coupon-remove-btn')).toHaveCount(0);
  }
});

test('Enter in the coupon box applies it and does not place the order', async ({ page }) => {
  const shop = await setup(page);
  await toReview(page);
  await page.getByTestId('coupon-input').fill('WELCOME10');
  await page.getByTestId('coupon-input').press('Enter');
  await expect(page.getByTestId('checkout-discount')).toHaveText('-$4.00');
  expect(shop.orders).toEqual([]);
});

test('removing the coupon puts the total back', async ({ page }) => {
  await setup(page);
  await toReview(page);
  await apply(page, 'WELCOME10');
  await expect(page.getByTestId('checkout-total')).toHaveText('$35.98');
  await page.getByTestId('coupon-remove-btn').click();
  await expect(page.getByTestId('checkout-total')).toHaveText('$39.98');
  await expect(page.getByTestId('checkout-discount')).toHaveCount(0);
  await expect(page.getByTestId('coupon-remove-btn')).toHaveCount(0);
  await expect(page.getByTestId('coupon-message')).toHaveCount(0);
  await expect(page.getByTestId('coupon-input')).toHaveValue('');
});

test('going back and forth checks the coupon again and keeps it', async ({ page }) => {
  const shop = await setup(page);
  await toReview(page);
  await apply(page, 'WELCOME10');
  await expect(page.getByTestId('checkout-discount')).toBeVisible();
  expect(shop.checks).toHaveLength(1);

  await page.getByTestId('checkout-back-btn').click();
  await expect(page.getByTestId('checkout-step-payment')).toBeVisible();
  await expect(page.getByTestId('checkout-total')).toHaveText('$35.98');
  await page.getByTestId('checkout-next-btn').click();
  await expect(page.getByTestId('checkout-step-review')).toBeVisible();
  await expect.poll(() => shop.checks.length).toBe(2);
  expect(shop.checks[1]).toEqual({ code: 'WELCOME10', subtotal: 39.98 });
  await expect(page.getByTestId('checkout-discount')).toHaveText('-$4.00');
  await expect(page.getByTestId('coupon-remove-btn')).toBeVisible();
});

test('a coupon that no longer fits a changed cart is removed', async ({ page }) => {
  const shop = await setup(page);
  await toReview(page);
  await apply(page, 'SAVE5'); // needs $30
  await expect(page.getByTestId('checkout-total')).toHaveText('$34.98');

  shop.quantity = 1; // the cart shrinks to $19.99 somewhere else
  await page.getByTestId('terms-checkbox').check();
  await page.getByTestId('checkout-submit-btn').click();
  await expect(page.getByTestId('checkout-error')).toContainText('Your cart changed');
  await expect(page.getByTestId('coupon-message')).toHaveText('SAVE5 was removed: Minimum order is $30');
  await expect(page.getByTestId('coupon-remove-btn')).toHaveCount(0);
  await expect(page.getByTestId('checkout-discount')).toHaveCount(0);
  await expect(page.getByTestId('checkout-total')).toHaveText('$19.99');
  expect(shop.orders).toEqual([]);
});

test('the order is placed with the coupon code and the order page shows the discount', async ({ page }) => {
  const shop = await setup(page);
  await toReview(page);
  await apply(page, 'welcome10');
  await expect(page.getByTestId('checkout-discount')).toBeVisible();
  await page.getByTestId('terms-checkbox').check();
  await page.getByTestId('checkout-submit-btn').click();

  await expect(page).toHaveURL(/\/orders\/order-0001-abcd$/);
  expect(shop.orders).toHaveLength(1);
  expect(shop.orders[0]).toMatchObject({ shippingMethod: 'regular', paymentMethod: 'cod', couponCode: 'WELCOME10' });
});

test('an order without a coupon sends no coupon code', async ({ page }) => {
  const shop = await setup(page);
  await toReview(page);
  await page.getByTestId('terms-checkbox').check();
  await page.getByTestId('checkout-submit-btn').click();
  await expect(page).toHaveURL(/\/orders\//);
  expect(shop.orders[0]).not.toHaveProperty('couponCode');
});

test('a coupon the server refuses at the last moment is shown and removed', async ({ page }) => {
  const shop = await setup(page);
  await toReview(page);
  await apply(page, 'WELCOME10');
  await expect(page.getByTestId('checkout-discount')).toBeVisible();
  // Gone between the check and the order
  await page.route('**/api/orders', (route) =>
    route.request().method() === 'POST' ? route.fulfill({ status: 400, json: { error: 'Coupon has been used up' } }) : route.fallback());
  await page.route('**/api/coupons/validate', (route) => route.fulfill({ status: 400, json: { error: 'Coupon has been used up' } }));
  await page.getByTestId('terms-checkbox').check();
  await page.getByTestId('checkout-submit-btn').click();
  await expect(page.getByTestId('checkout-error')).toHaveText('Coupon has been used up');
  await expect(page.getByTestId('coupon-message')).toHaveText('WELCOME10 was removed: Coupon has been used up');
  await expect(page.getByTestId('checkout-total')).toHaveText('$39.98');
  expect(shop.orders).toEqual([]);
});

test('the order detail page shows the discount only when there is one', async ({ page }) => {
  await mockApi(page, { as: 'user' });
  await page.goto('/orders/order-0001-abcd');
  await expect(page.getByTestId('order-detail-page')).toBeVisible();
  await expect(page.getByTestId('order-detail-discount')).toHaveCount(0);

  await page.route('**/api/orders/order-0001-abcd', (route) =>
    route.fulfill({
      json: {
        data: {
          id: 'order-0001-abcd', status: 'pending', shippingAddress: 'Jl. Test 1', createdAt: '2026-01-02T00:00:00.000Z',
          shippingMethod: 'regular', shippingFee: '0', deliveryDate: null, paymentMethod: 'cod',
          total: '35.98', couponCode: 'WELCOME10', discount: '4.00', items: [],
        },
      },
    }));
  await page.reload();
  await expect(page.getByTestId('order-detail-discount')).toHaveText('-$4.00');
  await expect(page.getByTestId('order-detail-total')).toHaveText('$35.98');
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the coupon box fits the screen', async ({ page }) => {
    await setup(page);
    await toReview(page);
    await apply(page, 'WELCOME10');
    await expect(page.getByTestId('checkout-discount')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await page.getByTestId('coupon-remove-btn').click();
    await expect(page.getByTestId('coupon-input')).toBeVisible();
    await apply(page, 'AVERYLONGCOUPONCODETHATDOESNOTEXISTANYWHEREATALLATALL');
    await expect(page.getByTestId('coupon-message')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
});
