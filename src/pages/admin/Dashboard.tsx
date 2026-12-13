import { useQuery } from '@tanstack/react-query';
import { fetchStats } from '../../api/admin';
import { Spinner } from '../../components/Spinner';
import { money } from '../../lib/format';

export function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({ queryKey: ['admin-stats'], queryFn: fetchStats });

  if (isLoading) return <Spinner />;

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers, testId: 'stat-total-users', color: 'bg-[#e3eef9] text-[#1e4f7a]' },
    { label: 'Total Products', value: stats?.totalProducts, testId: 'stat-total-products', color: 'bg-[#ece6f6] text-[#533f85]' },
    { label: 'Total Orders', value: stats?.totalOrders, testId: 'stat-total-orders', color: 'bg-[#f8eecb] text-[#7a5a0a]' },
    { label: 'Total Revenue', value: money(stats?.totalRevenue || 0), testId: 'stat-total-revenue', color: 'bg-[#e5eedf] text-[#3f5f32]' },
  ];

  return (
    <div data-testid="admin-dashboard-page">
      <h1 className="page-title mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.testId} data-testid={card.testId} className={`rounded-2xl border border-line p-4 ${card.color}`}>
            <p className="text-sm font-medium">{card.label}</p>
            <p className="mt-1 text-2xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
