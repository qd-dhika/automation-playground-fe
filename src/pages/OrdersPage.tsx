import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getOrders } from '../api/orders';
import { Pagination } from '../components/Pagination';
import { Spinner } from '../components/Spinner';
import { EmptyState } from '../components/EmptyState';
import { date, money, STATUS_COLOR } from '../lib/format';

export function OrdersPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({ queryKey: ['orders', page], queryFn: () => getOrders(page) });

  if (isLoading) return <Spinner />;

  return (
    <div data-testid="orders-page" className="mx-auto max-w-4xl">
      <h1 className="page-title mb-6">My Orders</h1>

      {!data?.data || data.data.length === 0 ? (
        <EmptyState testId="orders-empty" title="No orders yet.">
          <Link to="/" className="btn-primary">Start Shopping</Link>
        </EmptyState>
      ) : (
        <div className="card overflow-x-auto">
          <table data-testid="orders-table" className="w-full text-sm">
            <thead className="table-head">
              <tr>
                {['Order ID', 'Date', 'Total', 'Status', 'Action'].map((h) => <th key={h} className="px-5 py-3 text-left">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.data.map((order) => (
                <tr key={order.id} data-testid="order-row" className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-mono text-xs text-slate-500">#{order.id.slice(0, 8)}</td>
                  <td className="px-5 py-4">{date(order.createdAt)}</td>
                  <td className="px-5 py-4 font-bold">{money(order.total)}</td>
                  <td className="px-5 py-4">
                    <span data-testid="order-status" className={`badge ${STATUS_COLOR[order.status] ?? 'bg-slate-100'}`}>{order.status}</span>
                  </td>
                  <td className="px-5 py-4">
                    <Link to={`/orders/${order.id}`} data-testid="order-view-btn" className="font-semibold text-primary hover:underline">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && <Pagination currentPage={page} totalPages={data.meta.totalPages} onPageChange={setPage} />}
    </div>
  );
}
