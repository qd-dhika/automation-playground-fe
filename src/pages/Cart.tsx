import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { fetchCart, updateCartItem, removeCartItem } from '../api/cart';
import { Spinner } from '../components/Spinner';
import { ProductImage } from '../components/ProductImage';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../store/toast';
import { apiError, money } from '../lib/format';

const qtyButton = 'flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-lg hover:bg-slate-100 disabled:opacity-40';

export function Cart() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: items, isLoading } = useQuery({ queryKey: ['cart'], queryFn: fetchCart });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['cart'] });

  const updateMutation = useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) => updateCartItem(id, quantity),
    onSettled: refresh,
  });
  const toast = useToast((s) => s.show);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const removeMutation = useMutation({
    mutationFn: (id: string) => removeCartItem(id),
    onSuccess: () => toast('Removed from cart'),
    onError: (err) => toast(apiError(err, 'Failed to remove item'), 'error'),
    onSettled: refresh,
  });

  if (isLoading) return <Spinner />;

  const total = items?.reduce((sum, item) => sum + parseFloat(item.product.price) * item.quantity, 0) ?? 0;

  return (
    <div data-testid="cart-page" className="mx-auto max-w-5xl">
      <h1 className="page-title mb-6">Shopping Cart</h1>
      {updateMutation.isError && <p className="alert-error mb-4">{apiError(updateMutation.error, 'Failed to update quantity')}</p>}

      {(!items || items.length === 0) && (
        <EmptyState testId="cart-empty-message" title="Your cart is empty.">
          <Link to="/" className="btn-primary">Browse Products</Link>
        </EmptyState>
      )}

      {items && items.length > 0 && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0 space-y-3">
            {items.map((item) => (
              <div key={item.id} data-testid="cart-item" className="card flex flex-wrap items-center gap-3 p-3 sm:gap-4 sm:p-4">
                <Link to={`/products/${item.product.id}`} className="shrink-0">
                  <ProductImage src={item.product.imageUrl} alt={item.product.name} className="h-20 w-20 rounded-xl bg-slate-100" />
                </Link>
                <div className="min-w-36 flex-1">
                  <p data-testid="cart-item-name" className="truncate font-semibold">{item.product.name}</p>
                  <p data-testid="cart-item-price" className="text-sm text-slate-500">{money(item.product.price)} each</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    data-testid="cart-quantity-decrease"
                    onClick={() => updateMutation.mutate({ id: item.id, quantity: item.quantity - 1 })}
                    disabled={item.quantity <= 1 || updateMutation.isPending}
                    className={qtyButton}
                    aria-label="Decrease quantity"
                  >−</button>
                  <span data-testid="cart-item-quantity" className="w-8 text-center font-semibold">{item.quantity}</span>
                  <button
                    data-testid="cart-quantity-increase"
                    onClick={() => updateMutation.mutate({ id: item.id, quantity: item.quantity + 1 })}
                    disabled={item.quantity >= item.product.stock || updateMutation.isPending}
                    className={qtyButton}
                    aria-label="Increase quantity"
                  >+</button>
                </div>
                <p className="ml-auto min-w-20 text-right font-bold">{money(parseFloat(item.product.price) * item.quantity)}</p>
                <button
                  data-testid="cart-item-remove"
                  onClick={() => setRemovingId(item.id)}
                  disabled={removeMutation.isPending}
                  className="rounded-lg px-2 py-1 text-slate-500 hover:bg-[#f9e2e2] hover:text-[#8f2f2f] disabled:opacity-40"
                  aria-label="Remove item"
                >✕</button>
              </div>
            ))}
          </div>

          <div className="card min-w-0 p-5">
            <p className="text-sm text-slate-500">Order Total</p>
            <p data-testid="cart-total" className="mt-1 text-3xl font-bold">{money(total)}</p>
            <button data-testid="cart-checkout-btn" onClick={() => navigate('/checkout')} className="btn-primary mt-5 w-full">
              Proceed to Checkout
            </button>
            <Link to="/" className="mt-3 block text-center text-sm text-primary hover:underline">Continue shopping</Link>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={removingId !== null}
        title="Remove item"
        message="Remove this item from your cart?"
        confirmLabel="Remove"
        onConfirm={() => { removeMutation.mutate(removingId!); setRemovingId(null); }}
        onCancel={() => setRemovingId(null)}
      />
    </div>
  );
}
