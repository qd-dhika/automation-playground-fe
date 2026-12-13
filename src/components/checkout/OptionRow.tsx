import type { ReactNode } from 'react';

interface Props {
  name: string;
  testId: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}

export function OptionRow({ name, testId, checked, onChange, children }: Props) {
  return (
    <label className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-sm ${checked ? 'border-primary bg-primary/5' : 'border-line hover:bg-slate-50'}`}>
      <input type="radio" name={name} data-testid={testId} checked={checked} onChange={onChange} className="h-4 w-4 accent-primary" />
      <span className="flex min-w-0 flex-1 justify-between gap-3">{children}</span>
    </label>
  );
}
