import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAdminOrders, updateAdminOrder } from '../../api/admin';
import { Pagination } from '../../components/Pagination';
import { Spinner } from '../../components/Spinner';
import { date, money, ORDER_STATUSES, STATUS_COLOR } from '../../lib/format';

export function AdminOrders() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', { status: statusFilter, page }],
    queryFn: () => fetchAdminOrders({ status: statusFilter || undefined, page }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      updateAdminOrder(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-orders'] }),
  });

  return (
    <div data-testid="admin-orders-page">
      <h1 className="page-title mb-4">Orders</h1>

      <div className="mb-4">
        <select
          data-testid="admin-order-status-filter"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className="input w-56!"
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <Spinner />}

      {updateMutation.isError && (
        <p role="alert" data-testid="admin-order-error" className="mb-4 alert-error">
          {(updateMutation.error as { response?: { data?: { error?: string } } }).response?.data?.error ?? 'Failed to update order status'}
        </p>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm" data-testid="admin-orders-table">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-2.5 text-left">Order ID</th>
              <th className="px-4 py-2.5 text-left">Customer</th>
              <th className="px-4 py-2.5 text-right">Total</th>
              <th className="px-4 py-2.5 text-center">Status</th>
              <th className="px-4 py-2.5 text-left">Date</th>
              <th className="px-4 py-2.5 text-center">Update Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data?.data.map((order) => (
              <tr
                key={order.id}
                data-testid={`admin-order-row-${order.id}`}
                className="hover:bg-slate-50"
              >
                <td className="px-4 py-2.5 font-mono text-xs whitespace-nowrap text-muted">
                  #{order.id.slice(0, 8)}
                </td>
                <td className="px-4 py-2.5">
                  {order.user?.name ?? '—'}
                  <br />
                  <span className="text-xs text-muted">{order.user?.email ?? ''}</span>
                </td>
                <td className="px-4 py-2.5 text-right font-semibold whitespace-nowrap">
                  {money(order.total)}
                </td>
                <td className="px-4 py-2.5 text-center">
                  <span
                    className={`badge ${
                      STATUS_COLOR[order.status] ?? 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-xs whitespace-nowrap text-muted">
                  {date(order.createdAt)}
                </td>
                <td className="px-4 py-2.5 text-center">
                  <select
                    data-testid={`admin-order-status-select-${order.id}`}
                    value={order.status}
                    onChange={(e) =>
                      updateMutation.mutate({ id: order.id, status: e.target.value })
                    }
                    aria-label="Update status"
                    className="input w-36! py-1.5! text-xs!"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data?.data.length === 0 && (
          <p data-testid="empty-state" className="py-8 text-center text-muted">
            No orders found.
          </p>
        )}
      </div>

      {data && (
        <Pagination
          currentPage={page}
          totalPages={data.meta.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
