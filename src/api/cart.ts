import { apiClient } from './client';

export interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: string;
    imageUrl: string | null;
    stock: number;
  };
}

export async function fetchCart(): Promise<CartItem[]> {
  const res = await apiClient.get('/cart');
  return res.data.data;
}

export async function addToCart(productId: string, quantity: number): Promise<CartItem> {
  const res = await apiClient.post('/cart', { productId, quantity });
  return res.data.data;
}

export async function updateCartItem(cartItemId: string, quantity: number): Promise<CartItem> {
  const res = await apiClient.put(`/cart/${cartItemId}`, { quantity });
  return res.data.data;
}

export async function removeCartItem(cartItemId: string): Promise<void> {
  await apiClient.delete(`/cart/${cartItemId}`);
}
