import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getOrders, type OrderSort } from '../api/orders';
import { Pagination } from '../components/Pagination';
import { Spinner } from '../components/Spinner';
import { EmptyState } from '../components/EmptyState';
import { date, money, ORDER_STATUSES, STATUS_COLOR } from '../lib/format';

const SORTS: { id: OrderSort; label: string }[] = [
  { id: 'date_desc', label: 'Newest first' },
  { id: 'date_asc', label: 'Oldest first' },
  { id: 'total_desc', label: 'Total: High to Low' },
  { id: 'total_asc', label: 'Total: Low to High' },
];

export function OrdersPage() {
  // Status, sort and page live in the address bar, so Back from an order returns to the same list
  const [params, setParams] = useSearchParams();
  const status = ORDER_STATUSES.find((s) => s === params.get('status')) ?? '';
  const sort = SORTS.find((s) => s.id === params.get('sort'))?.id ?? 'date_desc';
  const requested = Number(params.get('page'));
  const page = Number.isInteger(requested) && requested > 0 ? requested : 1;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['orders', page, status, sort],
    queryFn: () => getOrders(page, { status: status || undefined, sort }),
  });

  function show(next: { status?: string; sort?: string; page?: number }) {
    const view = { status, sort, page: 1, ...next };
    const query = new URLSearchParams();
    if (view.status) query.set('status', view.status);
    if (view.sort !== 'date_desc') query.set('sort', view.sort);
    if (view.page > 1) query.set('page', String(view.page));
    setParams(query);
  }

  return (
    <div data-testid="orders-page" className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">My Orders</h1>
        <div className="flex flex-wrap gap-2">
          <select data-testid="order-status-filter" aria-label="Status" value={status} onChange={(e) => show({ status: e.target.value })} className="input w-auto! py-2!">
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </select>
          <select data-testid="order-sort" aria-label="Sort by" value={sort} onChange={(e) => show({ sort: e.target.value })} className="input w-auto! py-2!">
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
      </div>

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <p data-testid="error-message" className="alert-error text-center">Failed to load orders.</p>
      ) : !data?.data.length ? (
        <EmptyState testId="orders-empty" title={status ? `No ${status} orders.` : page > 1 ? 'No orders on this page.' : 'No orders yet.'}>
          {status || page > 1 ? (
            <button type="button" onClick={() => show({ status: '' })} className="btn-soft" data-testid="orders-show-all-btn">Show all orders</button>
          ) : (
            <Link to="/" className="btn-primary">Start Shopping</Link>
          )}
        </EmptyState>
      ) : (
        <div className="card overflow-x-auto">
          <table data-testid="orders-table" className="w-full text-sm">
            <thead className="table-head">
              <tr>
                {['Order ID', 'Date', 'Total', 'Status', 'Action'].map((h) => <th key={h} className="px-1.5 py-3 text-left first:pl-3 sm:px-5 sm:first:pl-5">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.data.map((order) => (
                <tr key={order.id} data-testid="order-row" className="hover:bg-slate-50">
                  <td className="py-3 pr-1.5 pl-3 font-mono text-xs whitespace-nowrap text-slate-500 sm:px-5">#{order.id.slice(0, 8)}</td>
                  <td className="px-1.5 py-3 sm:px-5 sm:whitespace-nowrap">{date(order.createdAt)}</td>
                  <td className="px-1.5 py-3 font-bold sm:px-5">{money(order.total)}</td>
                  <td className="px-1.5 py-3 sm:px-5">
                    <span data-testid="order-status" className={`badge ${STATUS_COLOR[order.status] ?? 'bg-slate-100'}`}>{order.status}</span>
                  </td>
                  <td className="px-1.5 py-3 sm:px-5">
                    <Link to={`/orders/${order.id}`} data-testid="order-view-btn" className="font-semibold text-primary hover:underline">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && <Pagination currentPage={page} totalPages={data.meta.totalPages} onPageChange={(next) => show({ page: next })} />}
    </div>
  );
}
