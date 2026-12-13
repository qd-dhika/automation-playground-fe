import { expect, test, type Page } from '@playwright/test';
import { mockApi, products } from './mockApi';

const SUCCESS = '4111 1111 1111 1111';
const DECLINED = '4000 0000 0000 0002';
const SLOW = '4000 0000 0000 0044';

/** Mocks a cart that can be changed from the test, and records every order request */
async function setup(page: Page) {
  await mockApi(page, { as: 'user' });
  const shop = { quantity: 2, orders: [] as Record<string, unknown>[] };
  await page.route('**/api/cart', (route) =>
    route.fulfill({ json: { data: shop.quantity ? [{ id: 'item-1', quantity: shop.quantity, price: products[0].price, product: products[0] }] : [] } }));
  await page.route('**/api/orders', async (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    shop.orders.push(route.request().postDataJSON());
    // Slow enough for a second click to arrive while the first request is still open
    await new Promise((done) => setTimeout(done, 300));
    shop.quantity = 0;
    await route.fallback();
  });
  return shop;
}

const next = (page: Page) => page.getByTestId('checkout-next-btn').click();
const back = (page: Page) => page.getByTestId('checkout-back-btn').click();
const step = (page: Page, name: string) => expect(page.getByTestId(`checkout-step-${name}`)).toBeVisible();
const frame = (page: Page) => page.frameLocator('[data-testid="payment-frame"]');

async function toShipping(page: Page) {
  await page.goto('/checkout');
  await page.getByTestId('checkout-address-input').fill('Jl. Sudirman 1, Jakarta');
  await next(page);
  await step(page, 'shipping');
}

async function toPayment(page: Page) {
  await toShipping(page);
  await next(page);
  await step(page, 'payment');
}

async function toReview(page: Page) {
  await toPayment(page);
  await next(page);
  await step(page, 'review');
}

async function pay(page: Page, card: string, expiry = '12/39', cvc = '123') {
  const f = frame(page);
  await f.getByTestId('pay-card-number').fill(card);
  await f.getByTestId('pay-expiry').fill(expiry);
  await f.getByTestId('pay-cvc').fill(cvc);
  await f.getByTestId('pay-btn').click();
}

/** Lets a posted message reach its listener */
const settle = (page: Page) => page.evaluate(() => new Promise((done) => setTimeout(done, 100)));

const jakartaDay = (offset: number) =>
  new Date(Date.parse(`${new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())}T00:00:00Z`) + offset * 86_400_000)
    .toISOString().slice(0, 10);

test('the address step needs at least 5 characters', async ({ page }) => {
  await setup(page);
  await page.goto('/checkout');
  await page.getByTestId('checkout-address-input').fill('  ab  ');
  await next(page);
  await expect(page.getByTestId('checkout-address-error')).toBeVisible();
  await step(page, 'address');
  await expect(page.getByTestId('checkout-back-btn')).toHaveCount(0);
});

test('the shipping method changes the fee and the total', async ({ page }) => {
  await setup(page);
  await toShipping(page);
  await expect(page.getByTestId('shipping-option-regular')).toBeChecked();
  await expect(page.getByTestId('checkout-total')).toHaveText('$39.98');
  await page.getByTestId('shipping-option-express').check();
  await expect(page.getByTestId('checkout-shipping-fee')).toHaveText('$5.00');
  await expect(page.getByTestId('checkout-total')).toHaveText('$44.98');
  await page.getByTestId('shipping-option-same_day').check();
  await expect(page.getByTestId('checkout-total')).toHaveText('$51.98');
});

test('the delivery date must be within the next 30 days', async ({ page }) => {
  await setup(page);
  await toShipping(page);
  const input = page.getByTestId('delivery-date-input');
  await expect(input).toHaveAttribute('min', jakartaDay(0));
  await expect(input).toHaveAttribute('max', jakartaDay(30));
  for (const offset of [-1, 31]) {
    await input.fill(jakartaDay(offset));
    await next(page);
    await expect(page.getByTestId('delivery-date-error')).toBeVisible();
    await step(page, 'shipping');
  }
  await input.fill(jakartaDay(30));
  await next(page);
  await step(page, 'payment');
});

test('same day delivery takes no date or today only', async ({ page }) => {
  await setup(page);
  await toShipping(page);
  const input = page.getByTestId('delivery-date-input');
  await expect(page.getByTestId('delivery-date-hint')).toContainText('Jakarta time');
  // A later day chosen for another method is refused after switching
  await input.fill(jakartaDay(3));
  await page.getByTestId('shipping-option-same_day').check();
  await expect(input).toHaveAttribute('max', jakartaDay(0));
  await next(page);
  await expect(page.getByTestId('delivery-date-error')).toContainText('today');
  await step(page, 'shipping');

  await input.fill(jakartaDay(0));
  await next(page);
  await step(page, 'payment');
  await back(page);
  await input.fill('');
  await next(page);
  await step(page, 'payment');
});

test('other shipping methods still allow 30 days after trying same day', async ({ page }) => {
  await setup(page);
  await toShipping(page);
  await page.getByTestId('shipping-option-same_day').check();
  await page.getByTestId('shipping-option-express').check();
  await expect(page.getByTestId('delivery-date-input')).toHaveAttribute('max', jakartaDay(30));
});

test('going back keeps what was entered', async ({ page }) => {
  await setup(page);
  await toShipping(page);
  await page.getByTestId('shipping-option-express').check();
  await page.getByTestId('delivery-date-input').fill(jakartaDay(3));
  await next(page);
  await page.getByTestId('payment-method-bank_transfer').check();
  await next(page);
  await step(page, 'review');
  await back(page);
  await expect(page.getByTestId('payment-method-bank_transfer')).toBeChecked();
  await back(page);
  await expect(page.getByTestId('shipping-option-express')).toBeChecked();
  await expect(page.getByTestId('delivery-date-input')).toHaveValue(jakartaDay(3));
  await back(page);
  await expect(page.getByTestId('checkout-address-input')).toHaveValue('Jl. Sudirman 1, Jakarta');
});

test('card payment blocks the next step until the frame reports success', async ({ page }) => {
  await setup(page);
  await toPayment(page);
  await expect(page.getByTestId('payment-frame')).toHaveCount(0);
  await page.getByTestId('payment-method-card').check();
  await expect(frame(page).getByText('This is a fake payment')).toBeVisible();
  await next(page);
  await expect(page.getByTestId('payment-error')).toBeVisible();
  await step(page, 'payment');

  await pay(page, SUCCESS);
  await expect(frame(page).getByTestId('pay-status')).toHaveText('Payment successful');
  await expect(page.getByTestId('payment-error')).toHaveCount(0);
  await next(page);
  await step(page, 'review');

  // Coming back shows the payment as done instead of an empty card form
  await back(page);
  await expect(frame(page).getByTestId('pay-status')).toHaveText('Payment successful');
});

test('the declined card does not pay', async ({ page }) => {
  await setup(page);
  await toPayment(page);
  await page.getByTestId('payment-method-card').check();
  await pay(page, DECLINED);
  await expect(frame(page).getByTestId('pay-status')).toHaveText('Payment declined');
  await next(page);
  await expect(page.getByTestId('payment-error')).toBeVisible();
  await step(page, 'payment');
});

test('the slow card pays after 5 seconds', async ({ page }) => {
  await setup(page);
  await toPayment(page);
  await page.getByTestId('payment-method-card').check();
  const started = Date.now();
  await pay(page, SLOW);
  await expect(frame(page).getByTestId('pay-status')).toHaveText('Processing payment...');
  await expect(frame(page).getByTestId('pay-btn')).toBeDisabled();
  await next(page);
  await step(page, 'payment');
  await expect(frame(page).getByTestId('pay-status')).toHaveText('Payment successful', { timeout: 10_000 });
  expect(Date.now() - started).toBeGreaterThanOrEqual(4900);
  await next(page);
  await step(page, 'review');
});

test('the card form rejects unknown cards, past expiry and a short CVC', async ({ page }) => {
  await setup(page);
  await toPayment(page);
  await page.getByTestId('payment-method-card').check();
  const status = frame(page).getByTestId('pay-status');
  await pay(page, '4242 4242 4242 4242');
  await expect(status).toContainText('test card');
  await pay(page, SUCCESS, '01/20');
  await expect(status).toContainText('expiry');
  await pay(page, SUCCESS, '13/39');
  await expect(status).toContainText('expiry');
  await pay(page, SUCCESS, '12/39', '12');
  await expect(status).toContainText('CVC');
  await next(page);
  await step(page, 'payment');
});

test('a success message from anywhere but the payment frame is ignored', async ({ page }) => {
  await setup(page);
  await toPayment(page);
  await page.getByTestId('payment-method-card').check();
  await expect(frame(page).getByTestId('pay-btn')).toBeVisible();

  await page.evaluate(async () => {
    const message = { source: 'shopplayground-pay', status: 'success' };
    const own = document.querySelector<HTMLIFrameElement>('[data-testid="payment-frame"]')!.contentWindow;
    // the page itself
    window.postMessage(message, '*');
    // another frame of the same origin
    const other = document.body.appendChild(document.createElement('iframe'));
    await new Promise((done) => { other.onload = done; other.src = '/pay'; });
    (other.contentWindow as unknown as { eval: (code: string) => void }).eval(`parent.postMessage(${JSON.stringify(message)}, '*')`);
    // the payment frame's window, but claiming another origin
    window.dispatchEvent(new MessageEvent('message', { data: message, origin: 'https://evil.example', source: own }));
  });
  await settle(page);

  await next(page);
  await expect(page.getByTestId('payment-error')).toBeVisible();
  await step(page, 'payment');
});

test('changing the shipping method after paying asks for payment again', async ({ page }) => {
  await setup(page);
  await toPayment(page);
  await page.getByTestId('payment-method-card').check();
  await pay(page, SUCCESS);
  await expect(frame(page).getByTestId('pay-status')).toHaveText('Payment successful');
  await back(page);
  await page.getByTestId('shipping-option-express').check();
  await next(page);
  await expect(page.getByTestId('payment-notice')).toBeVisible();
  await expect(frame(page).getByTestId('pay-status')).toHaveText('');
  await next(page);
  await step(page, 'payment');
  await pay(page, SUCCESS);
  await expect(page.getByTestId('payment-notice')).toHaveCount(0);
  await next(page);
  await step(page, 'review');
});

test('switching payment method after paying asks for payment again', async ({ page }) => {
  await setup(page);
  await toPayment(page);
  await page.getByTestId('payment-method-card').check();
  await pay(page, SUCCESS);
  await expect(frame(page).getByTestId('pay-status')).toHaveText('Payment successful');
  await page.getByTestId('payment-method-cod').check();
  await page.getByTestId('payment-method-card').check();
  await next(page);
  await expect(page.getByTestId('payment-error')).toBeVisible();
  await step(page, 'payment');
});

test('a cart changed after paying does not place the order', async ({ page }) => {
  const shop = await setup(page);
  await toPayment(page);
  await page.getByTestId('payment-method-card').check();
  await pay(page, SUCCESS);
  await expect(frame(page).getByTestId('pay-status')).toHaveText('Payment successful');
  await next(page);
  await page.getByTestId('terms-checkbox').check();

  shop.quantity = 3; // as if changed in another tab
  await page.getByTestId('checkout-submit-btn').click();

  await step(page, 'payment');
  await expect(page.getByTestId('checkout-error')).toContainText('cart changed');
  await expect(page.getByTestId('checkout-total')).toHaveText('$59.97');
  await expect(page.getByTestId('payment-notice')).toBeVisible();
  await next(page);
  await step(page, 'payment');
  expect(shop.orders).toEqual([]);
});

test('the review step needs the terms accepted', async ({ page }) => {
  const shop = await setup(page);
  await toReview(page);
  await page.getByTestId('checkout-submit-btn').click();
  await expect(page.getByTestId('terms-error')).toBeVisible();
  const link = page.getByTestId('terms-link');
  await expect(link).toHaveAttribute('href', '/terms');
  await expect(link).toHaveAttribute('target', '_blank');
  expect(shop.orders).toEqual([]);
});

test('a double click places one order with the chosen options', async ({ page }) => {
  const shop = await setup(page);
  await toShipping(page);
  await page.getByTestId('shipping-option-express').check();
  await page.getByTestId('delivery-date-input').fill(jakartaDay(2));
  await next(page);
  await next(page);
  await page.getByTestId('terms-checkbox').check();
  await page.getByTestId('checkout-submit-btn').dblclick();

  await expect(page).toHaveURL('/orders/order-0001-abcd');
  await expect(page.getByTestId('toast')).toContainText('Order placed');
  expect(shop.orders).toEqual([{
    shippingAddress: 'Jl. Sudirman 1, Jakarta', shippingMethod: 'express', deliveryDate: jakartaDay(2), paymentMethod: 'cod',
  }]);
});

test('an empty delivery date is left out of the request', async ({ page }) => {
  const shop = await setup(page);
  await toReview(page);
  await page.getByTestId('terms-checkbox').check();
  await page.getByTestId('checkout-submit-btn').click();
  await expect(page).toHaveURL('/orders/order-0001-abcd');
  expect(shop.orders).toEqual([{ shippingAddress: 'Jl. Sudirman 1, Jakarta', shippingMethod: 'regular', paymentMethod: 'cod' }]);
});

test('Back after ordering does not order again', async ({ page }) => {
  const shop = await setup(page);
  await page.goto('/cart');
  await page.getByTestId('cart-checkout-btn').click();
  await page.getByTestId('checkout-address-input').fill('Jl. Sudirman 1, Jakarta');
  await next(page);
  await next(page);
  await next(page);
  await page.getByTestId('terms-checkbox').check();
  await page.getByTestId('checkout-submit-btn').click();
  await expect(page).toHaveURL('/orders/order-0001-abcd');

  await page.goBack();
  await expect(page).toHaveURL('/cart');
  await expect(page.getByTestId('cart-empty-message')).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL('/orders/order-0001-abcd');
  expect(shop.orders).toHaveLength(1);
});

test('a refused order shows the reason and can be retried', async ({ page }) => {
  await setup(page);
  await page.route('**/api/orders', (route) =>
    route.request().method() === 'POST' ? route.fulfill({ status: 400, json: { error: 'Insufficient stock' } }) : route.fallback());
  await toReview(page);
  await page.getByTestId('terms-checkbox').check();
  await page.getByTestId('checkout-submit-btn').click();
  await expect(page.getByTestId('checkout-error')).toHaveText('Insufficient stock');
  await expect(page.getByTestId('checkout-submit-btn')).toBeEnabled();
});

test.describe('for a tester west of UTC', () => {
  test.use({ timezoneId: 'America/New_York' });

  test('the review step shows the chosen delivery day, not the day before', async ({ page }) => {
    await setup(page);
    await toShipping(page);
    const chosen = jakartaDay(5);
    await page.getByTestId('delivery-date-input').fill(chosen);
    await next(page);
    await step(page, 'payment');
    await next(page);
    await step(page, 'review');
    await expect(page.getByTestId('review-date')).toHaveText(new RegExp(`^${Number(chosen.slice(8))} `));
  });
});
