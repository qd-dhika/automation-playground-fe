import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchStats, resetDemoData } from '../../api/admin';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Spinner } from '../../components/Spinner';
import { apiError, money } from '../../lib/format';
import { useAuthStore } from '../../store/auth';
import { useToast } from '../../store/toast';

export function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({ queryKey: ['admin-stats'], queryFn: fetchStats });

  const queryClient = useQueryClient();
  const isDemo = useAuthStore((s) => !!s.user?.isDemo);
  const toast = useToast((s) => s.show);
  const [confirming, setConfirming] = useState(false);

  const resetMutation = useMutation({
    mutationFn: resetDemoData,
    onSuccess: (message) => {
      queryClient.invalidateQueries();
      toast(message);
    },
    onError: (err) => toast(apiError(err, 'Failed to reset the data'), 'error'),
  });

  if (isLoading) return <Spinner />;

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers, testId: 'stat-total-users', color: 'bg-[#e3eef9] text-[#1e4f7a]' },
    { label: 'Total Products', value: stats?.totalProducts, testId: 'stat-total-products', color: 'bg-[#ece6f6] text-[#533f85]' },
    { label: 'Total Orders', value: stats?.totalOrders, testId: 'stat-total-orders', color: 'bg-[#f8eecb] text-[#7a5a0a]' },
    { label: 'Total Revenue', value: money(stats?.totalRevenue || 0), testId: 'stat-total-revenue', color: 'bg-[#e5eedf] text-[#3f5f32]' },
  ];

  return (
    <div data-testid="admin-dashboard-page">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">Dashboard</h1>
        {!isDemo && (
          <button
            type="button"
            data-testid="admin-reset-btn"
            onClick={() => setConfirming(true)}
            disabled={resetMutation.isPending}
            className="btn border border-[#8f2f2f] text-[#8f2f2f] hover:bg-[#f9e2e2]"
          >
            {resetMutation.isPending ? 'Resetting...' : 'Reset demo data'}
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.testId} data-testid={card.testId} className={`rounded-2xl border border-line p-4 ${card.color}`}>
            <p className="text-sm font-medium">{card.label}</p>
            <p className="mt-1 text-2xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>
      <ConfirmDialog
        open={confirming}
        title="Reset demo data"
        message="Orders, carts, registered accounts, added products and uploads will be removed. This cannot be undone."
        confirmLabel="Reset"
        onConfirm={() => { resetMutation.mutate(); setConfirming(false); }}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}
