import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { downloadInvoice, getOrderById, PAYMENTS, SHIPPING } from '../api/orders';
import { useToast } from '../store/toast';
import { Spinner } from '../components/Spinner';
import { ProductImage } from '../components/ProductImage';
import { EmptyState } from '../components/EmptyState';
import { calendarDate, date, money, STATUS_COLOR } from '../lib/format';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, isError } = useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrderById(id!),
    enabled: !!id,
  });
  const showToast = useToast((s) => s.show);
  const [downloading, setDownloading] = useState(false);

  async function getInvoice() {
    setDownloading(true);
    try {
      await downloadInvoice(id!);
    } catch {
      showToast('Could not download the invoice.', 'error');
    } finally {
      setDownloading(false);
    }
  }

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

  const shipping = SHIPPING.find((s) => s.id === order.shippingMethod)?.label ?? order.shippingMethod;
  const fee = Number(order.shippingFee);
  const discount = Number(order.discount ?? 0);
  // A plain calendar day: formatted in UTC so no time zone moves it to the day before
  const deliveryDate = order.deliveryDate
    ? calendarDate(order.deliveryDate)
    : 'Not chosen';

  return (
    <div data-testid="order-detail-page" className="mx-auto max-w-3xl">
      <Link to="/orders" className="text-sm font-medium text-primary hover:underline">← Back to Orders</Link>
      <div className="my-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title wrap-anywhere">Order #{order.id.slice(0, 8)}</h1>
        <button type="button" data-testid="order-invoice-btn" onClick={getInvoice} disabled={downloading} className="btn-soft">
          {downloading ? 'Downloading...' : 'Download invoice'}
        </button>
      </div>

      <div className="card mb-6 grid gap-5 p-5 *:min-w-0 sm:grid-cols-2">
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
        {discount > 0 && (
          <div>
            <p className="text-sm text-slate-500">Discount{order.couponCode ? ` (${order.couponCode})` : ''}</p>
            <p data-testid="order-detail-discount" className="mt-1 font-semibold">-{money(discount)}</p>
          </div>
        )}
        <div>
          <p className="text-sm text-slate-500">Shipping Address</p>
          <p data-testid="order-detail-address" className="mt-1 text-sm wrap-anywhere">{order.shippingAddress}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Shipping</p>
          <p data-testid="order-detail-shipping" className="mt-1 font-semibold">{shipping} ({fee ? money(fee) : 'free'})</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Delivery Date</p>
          <p data-testid="order-detail-delivery-date" className="mt-1 font-semibold">{deliveryDate}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Payment</p>
          <p data-testid="order-detail-payment" className="mt-1 font-semibold">{PAYMENTS.find((m) => m.id === order.paymentMethod)?.label ?? order.paymentMethod}</p>
        </div>
      </div>

      {order.items && order.items.length > 0 && (
        <div className="card overflow-x-auto">
          <h2 className="border-b border-line px-4 py-4 font-semibold sm:px-6">Items</h2>
          <table className="w-full text-sm">
            <thead className="table-head">
              <tr>
                {['Product', 'Qty', 'Price', 'Subtotal'].map((h) => <th key={h} className="px-2 py-3 text-left first:pl-4 sm:px-6">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <tr key={item.id} data-testid="order-item-row">
                  <td className="py-3 pr-2 pl-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <ProductImage src={item.product.imageUrl} alt={item.product.name} className="h-10 w-10 shrink-0 rounded-lg bg-slate-100 sm:h-14 sm:w-14" />
                      <span className="min-w-20 font-medium wrap-anywhere">{item.product.name}</span>
                    </div>
                  </td>
                  <td className="px-2 py-3 sm:px-6">{item.quantity}</td>
                  <td className="px-2 py-3 sm:px-6">{money(item.price)}</td>
                  <td className="px-2 py-3 font-bold sm:px-6">{money(parseFloat(item.price) * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
