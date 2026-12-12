import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAdminUsers, updateAdminUser, deleteAdminUser } from '../../api/admin';
import { Pagination } from '../../components/Pagination';
import { Spinner } from '../../components/Spinner';

export function AdminUsers() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', { search, page }],
    queryFn: () => fetchAdminUsers({ search, page }),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      updateAdminUser(id, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminUser(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  return (
    <div data-testid="admin-users-page">
      <h1 className="page-title mb-6">Users</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearch(searchInput);
          setPage(1);
        }}
        className="flex gap-2 mb-6"
      >
        <input
          type="text"
          data-testid="admin-users-search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by name or email..."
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
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-center">Role</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data?.data.map((user) => (
              <tr
                key={user.id}
                data-testid={`admin-user-row-${user.id}`}
                className="hover:bg-slate-50"
              >
                <td className="px-4 py-3">{user.name}</td>
                <td className="px-4 py-3 text-gray-600">{user.email}</td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      user.role === 'admin'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      user.isActive && !user.deletedAt
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {user.deletedAt ? 'Deleted' : user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex gap-2 justify-center">
                    {!user.deletedAt && (
                      <button
                        onClick={() =>
                          toggleMutation.mutate({ id: user.id, isActive: !user.isActive })
                        }
                        data-testid={`admin-user-toggle-btn-${user.id}`}
                        className="text-blue-600 hover:underline text-xs"
                      >
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                    {!user.deletedAt && (
                      <button
                        onClick={() => {
                          if (confirm('Delete this user?')) deleteMutation.mutate(user.id);
                        }}
                        data-testid={`admin-user-delete-btn-${user.id}`}
                        className="text-red-600 hover:underline text-xs"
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
          <p data-testid="empty-state" className="text-center py-8 text-gray-500">
            No users found.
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
