import { apiClient } from './client';

export interface OrderItem {
  id: string;
  quantity: number;
  price: string;
  product: { id: string; name: string; imageUrl: string | null };
}

export interface Order {
  id: string;
  total: string;
  status: string;
  shippingAddress: string;
  createdAt: string;
  items?: OrderItem[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export async function createOrder(shippingAddress: string): Promise<Order> {
  const res = await apiClient.post('/orders', { shippingAddress });
  return res.data.data;
}

export async function getOrders(page = 1): Promise<{ data: Order[]; meta: PaginationMeta }> {
  const res = await apiClient.get('/orders', { params: { page, limit: 10 } });
  return { data: res.data.data, meta: res.data.meta };
}

export async function getOrderById(id: string): Promise<Order> {
  const res = await apiClient.get(`/orders/${id}`);
  return res.data.data;
}
