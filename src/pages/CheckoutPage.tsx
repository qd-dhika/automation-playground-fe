import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchCart, type CartItem } from '../api/cart';
import { validateCoupon } from '../api/coupons';
import { createOrder, PAYMENTS, SHIPPING, type PaymentMethod, type ShippingMethod } from '../api/orders';
import { CouponBox, type AppliedCoupon } from '../components/checkout/CouponBox';
import { CardPayment } from '../components/checkout/CardPayment';
import { deliveryWindow } from '../components/checkout/dates';
import { OptionRow } from '../components/checkout/OptionRow';
import { OrderSummary } from '../components/checkout/OrderSummary';
import { Spinner } from '../components/Spinner';
import { apiError, calendarDate, money } from '../lib/format';
import { useToast } from '../store/toast';

const STEPS = ['address', 'shipping', 'payment', 'review'] as const;
type Step = (typeof STEPS)[number];

const STEP_TITLES: Record<Step, string> = { address: 'Address', shipping: 'Shipping', payment: 'Payment', review: 'Review' };

// In cents, so that totals can be compared exactly
const cartCents = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + Math.round(Number(item.product.price) * 100) * item.quantity, 0);

export function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const showToast = useToast((s) => s.show);
  const [step, setStep] = useState<Step>('address');
  const [address, setAddress] = useState('');
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('regular');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  // The total the card paid for; any other total needs a new payment
  const [paidCents, setPaidCents] = useState<number | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [stepError, setStepError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const busy = useRef(false);
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [couponMessage, setCouponMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const { data: items, isLoading } = useQuery({ queryKey: ['cart'], queryFn: fetchCart });
  const shipping = SHIPPING.find((s) => s.id === shippingMethod)!;
  const subtotalCents = cartCents(items ?? []);
  // A coupon checked against another subtotal is not trusted until it has been checked again
  const couponOk = !coupon || (coupon.fresh && coupon.cents === subtotalCents);
  const discountCents = coupon && coupon.cents === subtotalCents ? Math.round(coupon.discount * 100) : 0;
  const totalCents = Math.max(0, subtotalCents + shipping.fee * 100 - discountCents);
  const paid = paidCents === totalCents;
  const paymentOk = paymentMethod !== 'card' || paid;
  const window30 = deliveryWindow();
  const sameDay = shippingMethod === 'same_day';
  const lastDate = sameDay ? window30.min : window30.max;
  const index = STEPS.indexOf(step);

  // The cart can change under the review step
  if (step === 'review' && !paymentOk && !placing) setStep('payment');

  // Back on the review step, or a cart that changed under it: ask the server again
  useEffect(() => {
    if (!coupon || step !== 'review' || (coupon.fresh && coupon.cents === subtotalCents)) return;
    let current = true;
    validateCoupon(coupon.code, subtotalCents / 100).then(
      (result) => {
        if (!current) return;
        setCoupon({ code: result.code, discount: result.discount, cents: subtotalCents, fresh: true });
        setCouponMessage({ text: `${result.code} applied: -${money(result.discount)}`, ok: true });
      },
      (err) => {
        if (!current) return;
        setCoupon(null);
        setCouponMessage({ text: `${coupon.code} was removed: ${apiError(err, 'it could not be checked')}`, ok: false });
      },
    );
    return () => { current = false; };
  }, [coupon, step, subtotalCents]);

  function goTo(next: Step) {
    setCoupon((c) => c && { ...c, fresh: false });
    setStepError('');
    setError('');
    setStep(next);
  }

  function invalid(): string {
    if (step === 'address' && address.trim().length < 5) return 'Please enter a valid shipping address (min. 5 characters)';
    if (step === 'shipping' && deliveryDate && (deliveryDate < window30.min || deliveryDate > lastDate))
      return sameDay ? 'Same day delivery is for today only. Pick today or leave the date empty' : 'Choose a date from today up to 30 days ahead';
    if (step === 'payment' && !paymentOk) return 'Pay with the card form before continuing';
    if (step === 'review' && !couponOk) return 'Checking your coupon, try again in a moment';
    if (step === 'review' && !accepted) return 'Please accept the Terms & Conditions';
    return '';
  }

  async function placeOrder() {
    if (busy.current) return;
    busy.current = true;
    setPlacing(true);
    setError('');
    try {
      // The cart may have changed in another tab since this total was shown
      const fresh = await queryClient.fetchQuery({ queryKey: ['cart'], queryFn: fetchCart, staleTime: 0 });
      if (cartCents(fresh) !== cartCents(items!)) {
        setError('Your cart changed. Check the new total and try again.');
        setPlacing(false);
        return;
      }
      const order = await createOrder({
        shippingAddress: address.trim(),
        shippingMethod,
        ...(deliveryDate && { deliveryDate }),
        paymentMethod,
        ...(coupon && { couponCode: coupon.code }),
      });
      showToast('Order placed');
      // Replaced, so that Back does not return to a checkout that is already done
      navigate(`/orders/${order.id}`, { replace: true });
      queryClient.setQueryData(['cart'], []);
      for (const key of ['cart', 'orders', 'products', 'product']) queryClient.invalidateQueries({ queryKey: [key] });
    } catch (err) {
      setError(apiError(err, 'Failed to place order'));
      // The coupon may be the reason: check it again
      setCoupon((c) => c && { ...c, fresh: false });
      setPlacing(false);
    } finally {
      busy.current = false;
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const problem = invalid();
    setStepError(problem);
    if (problem) return;
    if (step === 'review') placeOrder();
    else goTo(STEPS[index + 1]);
  }

  const errorText = (testId: string) =>
    stepError && <p data-testid={testId} role="alert" className="mt-2 text-xs text-[#8f2f2f]">{stepError}</p>;

  if (isLoading) return <Spinner />;
  if (!items || items.length === 0) return placing ? <Spinner /> : <Navigate to="/cart" replace />;

  return (
    <div data-testid="checkout-page" className="mx-auto max-w-4xl">
      <h1 className="page-title mb-4">Checkout</h1>
      <ol className="mb-6 flex flex-wrap gap-x-3 gap-y-2 text-xs sm:gap-x-5 sm:text-sm">
        {STEPS.map((name, i) => (
          <li key={name} aria-current={name === step ? 'step' : undefined} className={`flex items-center gap-1.5 sm:gap-2 ${name === step ? 'font-semibold' : 'text-muted'}`}>
            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${i <= index ? 'bg-primary text-white' : 'border border-line bg-surface'}`}>{i + 1}</span>
            {STEP_TITLES[name]}
          </li>
        ))}
      </ol>

      <div className="grid items-start gap-6 md:grid-cols-2 *:min-w-0">
        <form onSubmit={handleSubmit} noValidate data-testid="checkout-form" className="card p-5">
          {error && <p data-testid="checkout-error" role="alert" className="alert-error mb-3">{error}</p>}

          <div data-testid={`checkout-step-${step}`}>
            {step === 'address' && (
              <>
                <h2 className="mb-4 font-semibold">Shipping Address</h2>
                <label htmlFor="address" className="label">Address</label>
                <textarea
                  id="address"
                  data-testid="checkout-address-input"
                  value={address}
                  onChange={(e) => { setAddress(e.target.value); setStepError(''); }}
                  rows={5}
                  placeholder="Enter your full shipping address"
                  className="input resize-none"
                />
                {errorText('checkout-address-error')}
              </>
            )}

            {step === 'shipping' && (
              <>
                <h2 className="mb-4 font-semibold">Shipping Method</h2>
                <div className="space-y-2">
                  {SHIPPING.map((option) => (
                    <OptionRow key={option.id} name="shipping" testId={`shipping-option-${option.id}`} checked={shippingMethod === option.id} onChange={() => { setShippingMethod(option.id); setStepError(''); }}>
                      <span>{option.label}</span>
                      <span className="font-semibold">{option.fee ? money(option.fee) : 'Free'}</span>
                    </OptionRow>
                  ))}
                </div>
                <label htmlFor="delivery-date" className="label mt-4">Delivery date (optional)</label>
                <input
                  id="delivery-date"
                  type="date"
                  data-testid="delivery-date-input"
                  value={deliveryDate}
                  min={window30.min}
                  max={lastDate}
                  aria-describedby="delivery-date-hint"
                  onChange={(e) => { setDeliveryDate(e.target.value); setStepError(''); }}
                  className="input"
                />
                <p id="delivery-date-hint" data-testid="delivery-date-hint" className="mt-1.5 text-xs text-muted">
                  Dates are Jakarta time (WIB).{sameDay && ' Same day delivery: today or no date.'}
                </p>
                {errorText('delivery-date-error')}
              </>
            )}

            {step === 'payment' && (
              <>
                <h2 className="mb-4 font-semibold">Payment Method</h2>
                <div className="space-y-2">
                  {PAYMENTS.map((option) => (
                    <OptionRow
                      key={option.id}
                      name="payment"
                      testId={`payment-method-${option.id}`}
                      checked={paymentMethod === option.id}
                      onChange={() => { setPaymentMethod(option.id); setPaidCents(null); setStepError(''); }}
                    >
                      <span>{option.label}</span>
                    </OptionRow>
                  ))}
                </div>
                {paymentMethod === 'card' && (
                  <div className="mt-4">
                    {paidCents !== null && !paid && (
                      <p data-testid="payment-notice" role="status" className="mb-3 rounded-xl bg-[#f8eecb] px-4 py-3 text-sm text-[#7a5a0a]">
                        The total changed to {money(totalCents / 100)}. Please pay again.
                      </p>
                    )}
                    {/* A new total gets a new, empty payment frame */}
                    <CardPayment key={totalCents} paid={paid} onPaid={() => { setPaidCents(totalCents); setStepError(''); }} />
                  </div>
                )}
                {errorText('payment-error')}
              </>
            )}

            {step === 'review' && (
              <>
                <h2 className="mb-4 font-semibold">Review Your Order</h2>
                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="text-muted">Address</dt>
                    <dd data-testid="review-address" className="whitespace-pre-line wrap-anywhere">{address.trim()}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Shipping</dt>
                    <dd data-testid="review-shipping">{shipping.label}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Delivery date</dt>
                    <dd data-testid="review-date">{deliveryDate ? calendarDate(deliveryDate) : 'No preference'}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Payment</dt>
                    <dd data-testid="review-payment">{PAYMENTS.find((p) => p.id === paymentMethod)!.label}{paymentMethod === 'card' && ' (paid)'}</dd>
                  </div>
                </dl>
                <CouponBox
                  applied={coupon}
                  subtotalCents={subtotalCents}
                  message={couponMessage}
                  onApplied={setCoupon}
                  onRemove={() => { setCoupon(null); setCouponMessage(null); }}
                  onMessage={setCouponMessage}
                />
                <div className="mt-4 flex items-start gap-2 text-sm">
                  <input
                    id="terms"
                    type="checkbox"
                    data-testid="terms-checkbox"
                    checked={accepted}
                    onChange={(e) => { setAccepted(e.target.checked); setStepError(''); }}
                    className="mt-0.5 h-4 w-4 accent-primary"
                  />
                  <span>
                    <label htmlFor="terms">I accept the </label>{' '}
                    <Link to="/terms" target="_blank" rel="noopener noreferrer" data-testid="terms-link" className="text-primary underline">Terms &amp; Conditions</Link>
                  </span>
                </div>
                {errorText('terms-error')}
              </>
            )}
          </div>

          <div className="mt-5 flex gap-3">
            {index > 0 && (
              <button type="button" data-testid="checkout-back-btn" disabled={placing} onClick={() => goTo(STEPS[index - 1])} className="btn-soft py-3!">
                Back
              </button>
            )}
            {/* Separate keys: a click on Next must never turn into a click on Place Order */}
            {step === 'review' ? (
              <button key="place" type="submit" data-testid="checkout-submit-btn" disabled={placing} className="btn-primary flex-1 py-3!">
                {placing ? 'Placing Order...' : 'Place Order'}
              </button>
            ) : (
              <button key="next" type="submit" data-testid="checkout-next-btn" className="btn-primary flex-1 py-3!">
                Next
              </button>
            )}
          </div>
        </form>

        <OrderSummary items={items} fee={shipping.fee} discount={discountCents / 100} total={totalCents / 100} />
      </div>
    </div>
  );
}
