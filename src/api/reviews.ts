import { apiClient } from './client';
import type { PaginationMeta } from './products';

export type ReviewSort = 'newest' | 'highest' | 'lowest';

export interface Review {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  createdAt: string;
  author: string;
  mine: boolean;
}

export interface ReviewMeta extends PaginationMeta {
  average: number | null;
  count: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export interface ReviewList {
  data: Review[];
  /** The caller's own review wherever it is in the list; null for guests and before reviewing */
  mine: Review | null;
  meta: ReviewMeta;
}

export interface ReviewInput { rating: number; title?: string; body: string; }

export async function fetchReviews(productId: string, params: { page: number; sort: ReviewSort; limit?: number }): Promise<ReviewList> {
  const res = await apiClient.get(`/products/${productId}/reviews`, { params: { limit: 5, ...params } });
  return { data: res.data.data, mine: res.data.mine ?? null, meta: res.data.meta };
}

export async function createReview(productId: string, input: ReviewInput): Promise<Review> {
  const res = await apiClient.post(`/products/${productId}/reviews`, input);
  return res.data.data;
}

export async function updateReview(id: string, input: ReviewInput): Promise<Review> {
  const res = await apiClient.put(`/reviews/${id}`, input);
  return res.data.data;
}

export async function deleteReview(id: string): Promise<void> {
  await apiClient.delete(`/reviews/${id}`);
}
