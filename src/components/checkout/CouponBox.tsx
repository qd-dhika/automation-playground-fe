import { useState } from 'react';
import { validateCoupon } from '../../api/coupons';
import { apiError, money } from '../../lib/format';

export interface AppliedCoupon {
  code: string;
  discount: number;
  /** The items subtotal, in cents, that the discount was checked against */
  cents: number;
  /** False once the review step has been left: it is checked again on the way back */
  fresh: boolean;
}

interface Props {
  applied: AppliedCoupon | null;
  subtotalCents: number;
  message: { text: string; ok: boolean } | null;
  onApplied: (coupon: AppliedCoupon) => void;
  onRemove: () => void;
  onMessage: (message: { text: string; ok: boolean } | null) => void;
}

export function CouponBox({ applied, subtotalCents, message, onApplied, onRemove, onMessage }: Props) {
  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(false);

  async function apply() {
    const entered = code.trim();
    if (!entered || checking) return;
    setChecking(true);
    try {
      const result = await validateCoupon(entered, subtotalCents / 100);
      onApplied({ code: result.code, discount: result.discount, cents: subtotalCents, fresh: true });
      onMessage({ text: `${result.code} applied: -${money(result.discount)}`, ok: true });
      setCode('');
    } catch (err) {
      onMessage({ text: apiError(err, 'Could not check the coupon'), ok: false });
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="mt-4">
      <label htmlFor="coupon" className="label">Coupon code</label>
      {applied ? (
        <div className="flex items-center justify-between gap-3 text-sm">
          <span data-testid="coupon-applied" className="font-semibold wrap-anywhere">{applied.code}</span>
          <button type="button" data-testid="coupon-remove-btn" onClick={onRemove} className="btn-soft py-2!">Remove</button>
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            id="coupon"
            data-testid="coupon-input"
            value={code}
            onChange={(e) => { setCode(e.target.value); if (message) onMessage(null); }}
            // Enter applies the coupon, it must not place the order
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }}
            placeholder="Enter a code"
            autoComplete="off"
            className="input min-w-0 flex-1"
          />
          <button type="button" data-testid="coupon-apply-btn" disabled={checking} onClick={apply} className="btn-soft">Apply</button>
        </div>
      )}
      {message && (
        <p data-testid="coupon-message" role="status" className={`mt-2 ${message.ok ? 'alert-success' : 'alert-error'}`}>{message.text}</p>
      )}
    </div>
  );
}
