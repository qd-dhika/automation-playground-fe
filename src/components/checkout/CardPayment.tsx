import { useEffect, useRef, useState } from 'react';

/** The payment iframe. Only a success message from this very frame, on our own origin, counts. */
export function CardPayment({ paid, onPaid }: { paid: boolean; onPaid: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  // Fixed for the life of the frame, so paying does not reload it
  const [src] = useState(paid ? '/pay?paid=1' : '/pay');

  useEffect(() => {
    function receive(e: MessageEvent) {
      if (e.origin !== window.location.origin || !frame.current || e.source !== frame.current.contentWindow) return;
      if (e.data?.source === 'shopplayground-pay' && e.data.status === 'success') onPaid();
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [onPaid]);

  return <iframe ref={frame} src={src} title="Card payment" data-testid="payment-frame" className="h-96 w-full rounded-xl border border-line" />;
}
