import { useEffect, useRef, useState } from 'react';

const SUCCESS = '4111111111111111';
const DECLINED = '4000000000000002';
const SLOW = '4000000000000044';
const SLOW_MS = 5000;

function problem(card: string, expiry: string, cvc: string) {
  if (![SUCCESS, DECLINED, SLOW].includes(card)) return 'Use one of the test cards listed below';
  const [, month, year] = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(expiry) ?? [];
  // A card stays valid until the end of its expiry month
  if (!month || new Date(2000 + Number(year), Number(month), 1) <= new Date()) return 'Enter an expiry date in the future as MM/YY';
  if (!/^\d{3}$/.test(cvc)) return 'CVC must be 3 digits';
  return '';
}

/** A fake card form, shown inside an iframe on the checkout page. Nothing is sent anywhere. */
export function PaymentFrame() {
  const paidBefore = new URLSearchParams(window.location.search).has('paid');
  const [card, setCard] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [state, setState] = useState<'idle' | 'processing' | 'success'>(paidBefore ? 'success' : 'idle');
  const [failure, setFailure] = useState('');
  const timer = useRef<number>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function succeed() {
    setState('success');
    window.parent.postMessage({ source: 'shopplayground-pay', status: 'success' }, window.location.origin);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const digits = card.replace(/\s/g, '');
    const message = problem(digits, expiry.trim(), cvc.trim()) || (digits === DECLINED ? 'Payment declined' : '');
    setFailure(message);
    if (message) return;
    if (digits !== SLOW) return succeed();
    setState('processing');
    timer.current = window.setTimeout(succeed, SLOW_MS);
  }

  const status = state === 'success' ? 'Payment successful' : state === 'processing' ? 'Processing payment...' : failure;
  const locked = state !== 'idle';

  return (
    <div className="min-h-screen bg-surface p-4">
      <p className="rounded-xl bg-[#f8eecb] px-3 py-2 text-xs text-[#7a5a0a]">
        <strong>This is a fake payment.</strong> No money moves. Never enter a real card number.
      </p>
      <form onSubmit={handleSubmit} noValidate className="mt-3 space-y-3">
        <div>
          <label htmlFor="card" className="label">Card number</label>
          <input id="card" data-testid="pay-card-number" inputMode="numeric" autoComplete="off" placeholder="4111 1111 1111 1111" value={card} disabled={locked} onChange={(e) => setCard(e.target.value)} className="input" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="expiry" className="label">Expiry</label>
            <input id="expiry" data-testid="pay-expiry" autoComplete="off" placeholder="MM/YY" value={expiry} disabled={locked} onChange={(e) => setExpiry(e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="cvc" className="label">CVC</label>
            <input id="cvc" data-testid="pay-cvc" inputMode="numeric" autoComplete="off" placeholder="123" value={cvc} disabled={locked} onChange={(e) => setCvc(e.target.value)} className="input" />
          </div>
        </div>
        <button type="submit" data-testid="pay-btn" disabled={locked} className="btn-primary w-full">Pay</button>
      </form>
      <p data-testid="pay-status" role="status" className={`mt-2 min-h-5 text-sm font-semibold ${state === 'success' ? 'text-[#3f5f32]' : state === 'processing' ? 'text-muted' : 'text-[#8f2f2f]'}`}>{status}</p>
      <p className="mt-1 text-xs text-muted">
        Test cards: 4111 1111 1111 1111 succeeds, 4000 0000 0000 0002 is declined, 4000 0000 0000 0044 succeeds after 5 seconds.
      </p>
    </div>
  );
}
