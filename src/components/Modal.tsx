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
    <div data-testid={`${testId}-overlay`} className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div data-testid={testId} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 data-testid={`${testId}-title`} className="text-lg font-semibold text-gray-800">{title}</h2>
          <button onClick={onClose} data-testid={`${testId}-close-btn`} className="text-gray-500 hover:text-gray-700 text-xl">&#x2715;</button>
        </div>
        {children}
      </div>
    </div>
  );
}
