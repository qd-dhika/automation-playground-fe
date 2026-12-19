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
  shippingMethod: ShippingMethod;
  shippingFee: string;
  deliveryDate: string | null;
  paymentMethod: PaymentMethod;
  couponCode?: string | null;
  discount?: string;
  createdAt: string;
  items?: OrderItem[];
}

export type ShippingMethod = 'regular' | 'express' | 'same_day';
export type PaymentMethod = 'card' | 'bank_transfer' | 'cod';
export type OrderSort = 'date_desc' | 'date_asc' | 'total_desc' | 'total_asc';

export const SHIPPING: { id: ShippingMethod; label: string; fee: number }[] = [
  { id: 'regular', label: 'Regular', fee: 0 },
  { id: 'express', label: 'Express', fee: 5 },
  { id: 'same_day', label: 'Same day', fee: 12 },
];

export const PAYMENTS: { id: PaymentMethod; label: string }[] = [
  { id: 'card', label: 'Card' },
  { id: 'bank_transfer', label: 'Bank transfer' },
  { id: 'cod', label: 'Cash on delivery' },
];

export interface NewOrder {
  shippingAddress: string;
  shippingMethod: ShippingMethod;
  deliveryDate?: string;
  paymentMethod: PaymentMethod;
  couponCode?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export async function createOrder(input: NewOrder): Promise<Order> {
  const res = await apiClient.post('/orders', input);
  return res.data.data;
}

export async function getOrders(page = 1, filters: { status?: string; sort?: OrderSort } = {}): Promise<{ data: Order[]; meta: PaginationMeta }> {
  const res = await apiClient.get('/orders', { params: { page, limit: 10, ...filters } });
  return { data: res.data.data, meta: res.data.meta };
}

export async function downloadInvoice(orderId: string): Promise<void> {
  const res = await apiClient.get(`/orders/${orderId}/invoice`, { responseType: 'blob' });
  const url = URL.createObjectURL(res.data);
  const link = Object.assign(document.createElement('a'), { href: url, download: `invoice-${orderId.slice(0, 8)}.pdf` });
  link.click();
  URL.revokeObjectURL(url);
}

export async function getOrderById(id: string): Promise<Order> {
  const res = await apiClient.get(`/orders/${id}`);
  return res.data.data;
}
