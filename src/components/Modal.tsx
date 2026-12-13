import { useEffect } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  testId?: string;
}

export function Modal({ isOpen, onClose, title, children, testId = 'modal' }: Props) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div data-testid={`${testId}-overlay`} className="fixed inset-0 bg-ink/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div data-testid={testId} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-surface p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 data-testid={`${testId}-title`} className="text-lg font-semibold text-ink">{title}</h2>
          <button onClick={onClose} data-testid={`${testId}-close-btn`} className="rounded-lg px-2 py-1 text-muted hover:bg-slate-100 hover:text-ink">&#x2715;</button>
        </div>
        {children}
      </div>
    </div>
  );
}
