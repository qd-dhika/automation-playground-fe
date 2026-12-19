// The coupon rules of the real API, for the mocked tests. Money is in cents to avoid float noise.
interface MockCoupon {
  type: 'percent' | 'fixed';
  value: number;
  minSubtotal?: number;
  expired?: boolean;
  inactive?: boolean;
  usedUp?: boolean;
}

export const COUPONS: Record<string, MockCoupon> = {
  WELCOME10: { type: 'percent', value: 10 },
  SAVE5: { type: 'fixed', value: 5, minSubtotal: 30 },
  BIG20: { type: 'percent', value: 20, minSubtotal: 100 },
  ONCE50: { type: 'percent', value: 50, usedUp: true },
  EXPIRED15: { type: 'percent', value: 15, expired: true },
  OFFLINE25: { type: 'percent', value: 25, inactive: true },
};

export function checkCoupon(rawCode: string, subtotal: number): { status: number; json: object } {
  const code = String(rawCode ?? '').trim().toUpperCase();
  const coupon = COUPONS[code];
  const refuse = (error: string) => ({ status: 400, json: { error } });
  if (!coupon) return refuse('Coupon not found');
  if (coupon.inactive) return refuse('Coupon is not active');
  if (coupon.expired) return refuse('Coupon has expired');
  if (coupon.usedUp) return refuse('Coupon has been used up');
  if (coupon.minSubtotal !== undefined && subtotal < coupon.minSubtotal) return refuse(`Minimum order is $${coupon.minSubtotal}`);
  const cents = Math.round(subtotal * 100);
  const off = coupon.type === 'percent' ? Math.round((cents * coupon.value) / 100) : Math.min(coupon.value * 100, cents);
  return { status: 200, json: { data: { code, type: coupon.type, value: coupon.value, discount: off / 100 } } };
}
