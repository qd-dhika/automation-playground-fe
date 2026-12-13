import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAdminProducts, createAdminProduct, updateAdminProduct, deleteAdminProduct, uploadProductImage } from '../../api/admin';
import { fetchCategories } from '../../api/products';
import { Modal } from '../../components/Modal';
import { Pagination } from '../../components/Pagination';
import { Spinner } from '../../components/Spinner';
import { ProductImage } from '../../components/ProductImage';
import { money } from '../../lib/format';

interface ProductForm { name: string; description: string; price: string; stock: string; categoryId: string; imageUrl: string; }
const emptyForm: ProductForm = { name: '', description: '', price: '', stock: '', categoryId: '', imageUrl: '' };
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export function AdminProducts() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [formError, setFormError] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', { search, page }],
    queryFn: () => fetchAdminProducts({ search, page }),
  });

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        stock: parseInt(form.stock),
        categoryId: form.categoryId,
        imageUrl: form.imageUrl.trim() || undefined,
      };
      return editingId ? updateAdminProduct(editingId, payload) : createAdminProduct(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      setIsModalOpen(false);
      setForm(emptyForm);
      setEditingId(null);
    },
    onError: (err: { response?: { data?: { error?: string } } }) => {
      setFormError(err.response?.data?.error || 'Failed to save product');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminProduct(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-products'] }),
  });

  const uploadMutation = useMutation({
    mutationFn: uploadProductImage,
    onSuccess: (url) => setForm((current) => ({ ...current, imageUrl: url })),
    onError: (err: { response?: { data?: { error?: string } } }) => {
      setFormError(err.response?.data?.error || 'Failed to upload image');
    },
  });

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) return setFormError('Only JPG, PNG or WebP images are allowed');
    if (file.size > MAX_IMAGE_BYTES) return setFormError('Image must be 2 MB or smaller');
    setFormError('');
    uploadMutation.mutate(file);
  }

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError('');
    setIsModalOpen(true);
  }

  function openEdit(p: { id: string; name: string; description: string; price: string; stock: number; categoryId: string; imageUrl: string | null }) {
    setEditingId(p.id);
    setForm({ name: p.name, description: p.description, price: p.price, stock: String(p.stock), categoryId: p.categoryId, imageUrl: p.imageUrl ?? '' });
    setFormError('');
    setIsModalOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.description || !form.price || !form.stock || !form.categoryId) {
      setFormError('All fields are required');
      return;
    }
    saveMutation.mutate();
  }

  return (
    <div data-testid="admin-products-page">
      <div className="flex justify-between items-center mb-6">
        <h1 className="page-title">Products</h1>
        <button onClick={openCreate} data-testid="admin-products-add-btn" className="btn-primary">
          + Add Product
        </button>
      </div>

      {/* Search */}
      <form onSubmit={(e) => { e.preventDefault(); setSearch(searchInput); setPage(1); }} className="flex gap-2 mb-6">
        <input
          type="text"
          data-testid="admin-products-search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search products..."
          className="input flex-1"
        />
        <button type="submit" data-testid="admin-products-search-btn" className="btn-soft">Search</button>
      </form>

      {isLoading && <Spinner />}

      {/* Table */}
      <div className="card overflow-x-auto">
        <table data-testid="admin-products-table" className="w-full text-sm">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3 text-right">Stock</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data?.data.map((product) => (
              <tr key={product.id} data-testid="admin-product-row" className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <ProductImage src={product.imageUrl} name={product.name} alt="" className="h-11 w-11 shrink-0 rounded-lg bg-slate-100" />
                    <span className="font-medium">{product.name}</span>
                  {product.deletedAt && <span className="text-xs text-rose-500">(deleted)</span>}
                    </div>
                </td>
                <td className="px-4 py-3 text-gray-600">{product.category.name}</td>
                <td className="px-4 py-3 text-right">{money(product.price)}</td>
                <td className="px-4 py-3 text-right">{product.stock}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-1 rounded-full text-xs ${product.isActive && !product.deletedAt ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {product.deletedAt ? 'Deleted' : product.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={() => openEdit({
                        id: product.id,
                        name: product.name,
                        description: product.description,
                        price: product.price,
                        stock: product.stock,
                        categoryId: product.category.id,
                        imageUrl: product.imageUrl,
                      })}
                      data-testid="admin-product-edit-btn"
                      className="text-blue-600 hover:underline text-xs"
                    >
                      Edit
                    </button>
                    {!product.deletedAt && (
                      <button
                        onClick={() => { if (confirm('Delete this product?')) deleteMutation.mutate(product.id); }}
                        data-testid="admin-product-delete-btn"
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
          <p data-testid="empty-state" className="text-center py-8 text-gray-500">No products found.</p>
        )}
      </div>

      {data && <Pagination currentPage={page} totalPages={data.meta.totalPages} onPageChange={setPage} />}

      {/* Create/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Edit Product' : 'Add Product'} testId="product-modal">
        <form onSubmit={handleSubmit} data-testid="product-form" className="space-y-3">
          {formError && <p data-testid="product-form-error" className="text-red-600 text-sm">{formError}</p>}
          <div>
            <label className="label">Name</label>
            <input
              type="text"
              data-testid="product-modal-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              data-testid="product-modal-description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="input resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Price ($)</label>
              <input
                type="number"
                data-testid="product-modal-price"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                step="0.01"
                min="0"
                className="input"
              />
            </div>
            <div>
              <label className="label">Stock</label>
              <input
                type="number"
                data-testid="product-modal-stock"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                min="0"
                className="input"
              />
            </div>
          </div>
          <div>
            <label className="label">Category</label>
            <select
              data-testid="product-modal-category"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="input"
            >
              <option value="">Select category</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Image (optional)</label>
            <div className="flex items-center gap-3">
              <ProductImage src={form.imageUrl} alt="Preview" className="h-16 w-16 shrink-0 rounded-lg bg-slate-100" />
              <label className="btn-soft cursor-pointer">
                {uploadMutation.isPending ? 'Uploading...' : 'Upload photo'}
                <input
                  type="file"
                  accept={IMAGE_TYPES.join(',')}
                  data-testid="product-modal-upload"
                  onChange={handleFile}
                  disabled={uploadMutation.isPending}
                  className="sr-only"
                />
              </label>
              <span className="text-xs text-slate-500">JPG, PNG or WebP, max 2 MB</span>
            </div>
            <div className="mt-2">
              <input
                type="text"
                data-testid="product-modal-image"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="or paste an image URL"
                className="input"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saveMutation.isPending || uploadMutation.isPending}
              data-testid="product-modal-submit"
              className="btn-primary flex-1"
            >
              {saveMutation.isPending ? 'Saving...' : editingId ? 'Update' : 'Create'}
            </button>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              data-testid="product-form-cancel-btn"
              className="btn-soft flex-1"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
