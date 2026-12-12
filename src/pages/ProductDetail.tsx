import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchProduct } from '../api/products';
import { addToCart } from '../api/cart';
import { useAuthStore } from '../store/auth';
import { Spinner } from '../components/Spinner';
import { ProductImage } from '../components/ProductImage';
import { apiError, money } from '../lib/format';

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProduct(id!),
    enabled: !!id,
  });

  async function handleAddToCart() {
    if (!isAuthenticated) { navigate('/login'); return; }
    setAdding(true);
    try {
      await addToCart(id!, quantity);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      setMessage({ ok: true, text: 'Added to cart!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ ok: false, text: `Failed to add to cart: ${apiError(err, 'please try again')}` });
    } finally {
      setAdding(false);
    }
  }

  if (isLoading) return <Spinner />;
  if (isError || !product) return <p data-testid="error-message" className="alert-error text-center">Product not found.</p>;

  return (
    <div data-testid="product-detail-page" className="mx-auto max-w-5xl">
      <button onClick={() => navigate(-1)} data-testid="back-btn" className="mb-4 text-sm font-medium text-primary hover:underline">← Back</button>

      <div className="card grid gap-8 p-6 md:grid-cols-2 md:p-8">
        <div className="aspect-square overflow-hidden rounded-2xl bg-slate-100">
          <ProductImage src={product.imageUrl} alt={product.name} className="h-full w-full" />
        </div>

        <div className="flex flex-col justify-center gap-4">
          <span data-testid="product-detail-category" className="text-xs font-semibold uppercase tracking-wider text-primary">{product.category.name}</span>
          <h1 data-testid="product-name" className="page-title">{product.name}</h1>
          <p data-testid="product-price" className="text-4xl font-bold">{money(product.price)}</p>
          <p data-testid="product-description" className="text-slate-600">{product.description}</p>
          <p data-testid="product-detail-stock" className={`text-sm font-semibold ${product.stock > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>

          {product.stock > 0 && (
            <div className="flex items-center gap-3">
              <label htmlFor="quantity" className="text-sm font-medium text-slate-700">Qty:</label>
              <input
                id="quantity"
                type="number"
                data-testid="quantity-input"
                min={1}
                max={product.stock}
                value={quantity}
                onChange={(e) => setQuantity(Math.min(product.stock, Math.max(1, parseInt(e.target.value) || 1)))}
                className="input w-24! text-center"
              />
            </div>
          )}

          {message && <p data-testid="add-to-cart-message" className={message.ok ? 'alert-success' : 'alert-error'}>{message.text}</p>}

          <button onClick={handleAddToCart} disabled={adding || product.stock === 0} data-testid="add-to-cart-btn" className="btn-primary py-3.5! text-base!">
            {adding ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
