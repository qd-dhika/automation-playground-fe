import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getOrderById } from '../api/orders';
import { Spinner } from '../components/Spinner';
import { ProductImage } from '../components/ProductImage';
import { EmptyState } from '../components/EmptyState';
import { date, money, STATUS_COLOR } from '../lib/format';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, isError } = useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrderById(id!),
    enabled: !!id,
  });

  if (isLoading) return <Spinner />;

  if (isError || !order) {
    return (
      <div data-testid="order-detail-error">
        <EmptyState testId="error-message" title="Order not found.">
          <Link to="/orders" className="btn-primary">Back to Orders</Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div data-testid="order-detail-page" className="mx-auto max-w-3xl">
      <Link to="/orders" className="text-sm font-medium text-primary hover:underline">← Back to Orders</Link>
      <h1 className="page-title my-4">Order #{order.id.slice(0, 8)}</h1>

      <div className="card mb-6 grid gap-5 p-6 sm:grid-cols-2">
        <div>
          <p className="text-sm text-slate-500">Status</p>
          <span data-testid="order-detail-status" className={`badge mt-1 ${STATUS_COLOR[order.status] ?? 'bg-slate-100'}`}>{order.status}</span>
        </div>
        <div>
          <p className="text-sm text-slate-500">Date</p>
          <p className="mt-1 font-semibold">{date(order.createdAt)}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Total</p>
          <p data-testid="order-detail-total" className="mt-1 text-xl font-bold">{money(order.total)}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Shipping Address</p>
          <p data-testid="order-detail-address" className="mt-1 text-sm">{order.shippingAddress}</p>
        </div>
      </div>

      {order.items && order.items.length > 0 && (
        <div className="card overflow-x-auto">
          <h2 className="border-b border-slate-100 px-6 py-4 font-semibold">Items</h2>
          <table className="w-full text-sm">
            <thead className="table-head">
              <tr>
                {['Product', 'Qty', 'Price', 'Subtotal'].map((h) => <th key={h} className="px-6 py-3 text-left">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <tr key={item.id} data-testid="order-item-row">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <ProductImage src={item.product.imageUrl} alt={item.product.name} className="h-14 w-14 rounded-lg bg-slate-100" />
                      <span className="font-medium">{item.product.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3">{item.quantity}</td>
                  <td className="px-6 py-3">{money(item.price)}</td>
                  <td className="px-6 py-3 font-bold">{money(parseFloat(item.price) * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
