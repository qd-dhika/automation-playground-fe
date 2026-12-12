import { useQuery } from '@tanstack/react-query';
import { fetchStats } from '../../api/admin';
import { Spinner } from '../../components/Spinner';
import { money } from '../../lib/format';

export function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({ queryKey: ['admin-stats'], queryFn: fetchStats });

  if (isLoading) return <Spinner />;

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers, testId: 'stat-total-users', color: 'from-indigo-500 to-violet-500' },
    { label: 'Total Products', value: stats?.totalProducts, testId: 'stat-total-products', color: 'from-sky-500 to-cyan-500' },
    { label: 'Total Orders', value: stats?.totalOrders, testId: 'stat-total-orders', color: 'from-amber-500 to-orange-500' },
    { label: 'Total Revenue', value: money(stats?.totalRevenue || 0), testId: 'stat-total-revenue', color: 'from-emerald-500 to-teal-500' },
  ];

  return (
    <div data-testid="admin-dashboard-page">
      <h1 className="page-title mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.testId} data-testid={card.testId} className={`rounded-2xl bg-linear-to-br p-6 text-white shadow-soft ${card.color}`}>
            <p className="text-sm font-medium text-white/85">{card.label}</p>
            <p className="mt-2 text-3xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
