import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchCart } from '../api/cart';
import { createOrder } from '../api/orders';
import { Spinner } from '../components/Spinner';
import { ProductImage } from '../components/ProductImage';
import { apiError, money } from '../lib/format';

export function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [address, setAddress] = useState('');
  const [addressError, setAddressError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const { data: items, isLoading } = useQuery({ queryKey: ['cart'], queryFn: fetchCart });
  const total = items?.reduce((sum, item) => sum + parseFloat(item.product.price) * item.quantity, 0) || 0;

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (address.trim().length < 5) {
      setAddressError('Please enter a valid shipping address (min. 5 characters)');
      return;
    }
    setAddressError('');
    setPlacing(true);
    setError('');
    try {
      const order = await createOrder({ shippingAddress: address.trim(), shippingMethod: 'regular', paymentMethod: 'cod' });
      navigate(`/orders/${order.id}`);
      for (const key of ['cart', 'orders', 'products', 'product']) queryClient.invalidateQueries({ queryKey: [key] });
    } catch (err) {
      setError(apiError(err, 'Failed to place order'));
      setPlacing(false);
    }
  }

  if (isLoading) return <Spinner />;
  if (!items || items.length === 0) return placing ? <Spinner /> : <Navigate to="/cart" replace />;

  return (
    <div data-testid="checkout-page" className="mx-auto max-w-4xl">
      <h1 className="page-title mb-6">Checkout</h1>
      <div className="grid items-start gap-6 md:grid-cols-2 *:min-w-0">
        <div className="card p-5">
          <h2 className="mb-4 font-semibold">Shipping Address</h2>
          <form onSubmit={handlePlaceOrder} data-testid="checkout-form">
            {error && <p data-testid="checkout-error" className="alert-error mb-3">{error}</p>}
            <label htmlFor="address" className="label">Address</label>
            <textarea
              id="address"
              data-testid="checkout-address-input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={5}
              placeholder="Enter your full shipping address"
              className="input resize-none"
            />
            {addressError && <p data-testid="checkout-address-error" className="mt-1 text-xs text-[#8f2f2f]">{addressError}</p>}
            <button type="submit" data-testid="checkout-submit-btn" disabled={placing} className="btn-primary mt-4 w-full py-3!">
              {placing ? 'Placing Order...' : 'Place Order'}
            </button>
          </form>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 font-semibold">Order Summary</h2>
          <div data-testid="checkout-order-summary" className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 text-sm">
                <ProductImage src={item.product.imageUrl} alt={item.product.name} className="h-14 w-14 shrink-0 rounded-lg bg-slate-100" />
                <span className="min-w-0 flex-1 wrap-anywhere">{item.product.name} × {item.quantity}</span>
                <span className="font-semibold">{money(parseFloat(item.product.price) * item.quantity)}</span>
              </div>
            ))}
            <hr className="border-slate-200" />
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span data-testid="checkout-total">{money(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
