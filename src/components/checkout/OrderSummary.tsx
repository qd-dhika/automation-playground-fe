import type { CartItem } from '../../api/cart';
import { money } from '../../lib/format';
import { ProductImage } from '../ProductImage';

export function OrderSummary({ items, fee, discount = 0, total }: { items: CartItem[]; fee: number; discount?: number; total: number }) {
  return (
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
        <div className="flex justify-between text-sm text-muted">
          <span>Shipping</span>
          <span data-testid="checkout-shipping-fee">{money(fee)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-sm text-muted">
            <span>Discount</span>
            <span data-testid="checkout-discount">-{money(discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-lg font-bold">
          <span>Total</span>
          <span data-testid="checkout-total">{money(total)}</span>
        </div>
      </div>
    </div>
  );
}
