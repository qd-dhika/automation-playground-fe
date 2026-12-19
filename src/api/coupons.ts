import { apiClient } from './client';

export interface CouponResult {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  discount: number;
}

export async function validateCoupon(code: string, subtotal: number): Promise<CouponResult> {
  const res = await apiClient.post('/coupons/validate', { code, subtotal });
  return res.data.data;
}
