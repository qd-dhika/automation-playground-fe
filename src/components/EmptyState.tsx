import type { ReactNode } from 'react';

export function EmptyState({ title, testId, children }: { title: string; testId: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-4 px-6 py-16 text-center">
      <img src="/products/placeholder.svg" alt="" className="h-32 w-32 rounded-2xl" />
      <p data-testid={testId} className="text-slate-500">{title}</p>
      {children}
    </div>
  );
}
