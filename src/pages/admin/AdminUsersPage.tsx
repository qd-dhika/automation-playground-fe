import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAdminUsers, updateAdminUser, deleteAdminUser } from '../../api/admin';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Pagination } from '../../components/Pagination';
import { Spinner } from '../../components/Spinner';
import { apiError } from '../../lib/format';
import { useAuthStore } from '../../store/auth';
import { useToast } from '../../store/toast';

export function AdminUsers() {
  const queryClient = useQueryClient();
  const isDemo = useAuthStore((s) => !!s.user?.isDemo);
  const toast = useToast((s) => s.show);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', { search, page }],
    queryFn: () => fetchAdminUsers({ search, page }),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      updateAdminUser(id, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
    onError: (err) => toast(apiError(err, 'Failed to update user'), 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminUser(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
    onError: (err) => toast(apiError(err, 'Failed to delete user'), 'error'),
  });

  return (
    <div data-testid="admin-users-page">
      <h1 className="page-title mb-4">Users</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearch(searchInput);
          setPage(1);
        }}
        className="flex gap-2 mb-4"
      >
        <input
          type="text"
          data-testid="admin-users-search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={isDemo ? 'Search by name...' : 'Search by name or email...'}
          className="input flex-1"
        />
        <button
          type="submit"
          data-testid="admin-users-search-btn"
          className="btn-soft"
        >
          Search
        </button>
      </form>

      {isLoading && <Spinner />}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm" data-testid="admin-users-table">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-2.5 text-left">Name</th>
              <th className="px-4 py-2.5 text-left">Email</th>
              <th className="px-4 py-2.5 text-center">Role</th>
              <th className="px-4 py-2.5 text-center">Status</th>
              <th className="px-4 py-2.5 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data?.data.map((user) => (
              <tr
                key={user.id}
                data-testid={`admin-user-row-${user.id}`}
                className="hover:bg-slate-50"
              >
                <td className="min-w-36 px-4 py-2.5 font-medium sm:min-w-48">{user.name}</td>
                <td className="px-4 py-2.5 text-muted">{user.email}</td>
                <td className="px-4 py-2.5 text-center">
                  <span
                    className={`badge ${
                      user.role === 'admin'
                        ? 'bg-[#ece6f6] text-[#533f85]'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-center">
                  <span
                    className={`badge ${
                      user.isActive && !user.deletedAt
                        ? 'bg-[#e5eedf] text-[#3f5f32]'
                        : 'bg-[#f9e2e2] text-[#8f2f2f]'
                    }`}
                  >
                    {user.deletedAt ? 'Deleted' : user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-center">
                  <div className="flex gap-2 justify-center">
                    {!user.deletedAt && (
                      <button
                        onClick={() =>
                          toggleMutation.mutate({ id: user.id, isActive: !user.isActive })
                        }
                        data-testid={`admin-user-toggle-btn-${user.id}`}
                        disabled={isDemo}
                        className="text-xs font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline"
                      >
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                    {!user.deletedAt && (
                      <button
                        onClick={() => setDeletingId(user.id)}
                        data-testid={`admin-user-delete-btn-${user.id}`}
                        disabled={isDemo}
                        className="text-xs font-semibold text-[#8f2f2f] hover:underline disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data?.data.length === 0 && (
          <p data-testid="empty-state" className="py-8 text-center text-muted">
            No users found.
          </p>
        )}
      </div>

      <ConfirmDialog
        open={deletingId !== null}
        title="Delete user"
        message="Delete this user?"
        confirmLabel="Delete"
        onConfirm={() => { deleteMutation.mutate(deletingId!); setDeletingId(null); }}
        onCancel={() => setDeletingId(null)}
      />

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
