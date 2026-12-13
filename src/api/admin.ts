import { apiClient } from './client';
import type { PaginationMeta } from './products';

export interface AdminStats {
  totalUsers: number; totalProducts: number; totalOrders: number; totalRevenue: string | number;
}

export interface AdminProduct {
  id: string; name: string; description: string; price: string;
  stock: number; imageUrl: string | null; isActive: boolean;
  deletedAt: string | null; category: { id: string; name: string }; isBuiltIn?: boolean;
}

export interface AdminUser {
  id: string; name: string; email: string; role: string;
  isActive: boolean; deletedAt: string | null; createdAt: string;
}

export interface AdminOrder {
  id: string; total: string; status: string; shippingAddress: string; createdAt: string;
  user: { id: string; name: string; email: string };
  items: { id: string; quantity: number; price: string; product: { name: string } }[];
}

export async function resetDemoData(): Promise<string> {
  const res = await apiClient.post('/admin/reset');
  return res.data.data.message;
}

export async function fetchStats(): Promise<AdminStats> {
  const res = await apiClient.get('/admin/stats');
  return res.data.data;
}

export async function fetchAdminProducts(params: { search?: string; categoryId?: string; page?: number }): Promise<{ data: AdminProduct[]; meta: PaginationMeta }> {
  const res = await apiClient.get('/admin/products', { params: { ...params, limit: 10 } });
  return { data: res.data.data, meta: res.data.meta };
}

export async function uploadProductImage(file: File): Promise<string> {
  const res = await apiClient.post('/admin/uploads', file, { headers: { 'Content-Type': file.type } });
  return res.data.data.url;
}

export async function createAdminProduct(data: { name: string; description: string; price: number; stock: number; imageUrl?: string; categoryId: string }): Promise<AdminProduct> {
  const res = await apiClient.post('/admin/products', data);
  return res.data.data;
}

export async function updateAdminProduct(id: string, data: Partial<{ name: string; description: string; price: number; stock: number; isActive: boolean; imageUrl: string; categoryId: string }>): Promise<AdminProduct> {
  const res = await apiClient.put(`/admin/products/${id}`, data);
  return res.data.data;
}

export async function deleteAdminProduct(id: string): Promise<void> {
  await apiClient.delete(`/admin/products/${id}`);
}

export async function fetchAdminUsers(params: { search?: string; page?: number }): Promise<{ data: AdminUser[]; meta: PaginationMeta }> {
  const res = await apiClient.get('/admin/users', { params: { ...params, limit: 10 } });
  return { data: res.data.data, meta: res.data.meta };
}

export async function updateAdminUser(id: string, data: { isActive?: boolean; role?: string }): Promise<AdminUser> {
  const res = await apiClient.put(`/admin/users/${id}`, data);
  return res.data.data;
}

export async function deleteAdminUser(id: string): Promise<void> {
  await apiClient.delete(`/admin/users/${id}`);
}

export async function fetchAdminOrders(params: { status?: string; page?: number }): Promise<{ data: AdminOrder[]; meta: PaginationMeta }> {
  const res = await apiClient.get('/admin/orders', { params: { ...params, limit: 10 } });
  return { data: res.data.data, meta: res.data.meta };
}

export async function updateAdminOrder(id: string, status: string): Promise<AdminOrder> {
  const res = await apiClient.put(`/admin/orders/${id}`, { status });
  return res.data.data;
}
