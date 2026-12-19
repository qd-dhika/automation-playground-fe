import { apiClient } from './client';

export interface Category { id: string; name: string; }
export interface Product {
  id: string; name: string; description: string;
  price: string; stock: number; imageUrl: string | null;
  category: Category; createdAt: string;
  /** One decimal, null while nobody has reviewed the product */
  ratingAverage: number | null; reviewCount: number;
}
export interface PaginationMeta { page: number; limit: number; total: number; totalPages: number; }

export async function fetchCategories(): Promise<Category[]> {
  const res = await apiClient.get('/categories');
  return res.data.data;
}

export async function fetchProducts(params: {
  search?: string; categoryId?: string; sort?: string; page?: number; limit?: number;
  minPrice?: number; maxPrice?: number; inStock?: boolean; minRating?: number;
}): Promise<{ data: Product[]; meta: PaginationMeta }> {
  const res = await apiClient.get('/products', { params });
  return { data: res.data.data, meta: res.data.meta };
}

export async function fetchProduct(id: string): Promise<Product> {
  const res = await apiClient.get(`/products/${id}`);
  return res.data.data;
}
