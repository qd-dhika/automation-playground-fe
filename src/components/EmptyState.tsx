import type { ReactNode } from 'react';

export function EmptyState({ title, testId, children }: { title: string; testId: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-10 text-center">
      <img src="/products/placeholder.svg" alt="" className="h-20 w-20 rounded-2xl" />
      <p data-testid={testId} className="text-sm text-muted">{title}</p>
      {children}
    </div>
  );
}
