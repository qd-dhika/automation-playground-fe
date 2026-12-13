import { useToast } from '../store/toast';

export function ToastHost() {
  const { toasts, dismiss } = useToast();

  return (
    <div aria-live="polite" className="fixed bottom-4 right-4 z-[60] flex max-w-[calc(100vw-2rem)] flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} role="status" data-testid="toast" className={`card flex items-center gap-3 border-l-4 px-4 py-3 text-sm ${t.tone === 'ok' ? 'border-l-primary' : 'border-l-[#8f2f2f]'}`}>
          <span>{t.message}</span>
          <button type="button" data-testid="toast-close-btn" aria-label="Dismiss" onClick={() => dismiss(t.id)} className="text-slate-500 hover:text-ink">✕</button>
        </div>
      ))}
    </div>
  );
}
