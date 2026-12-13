import type { ReactNode } from 'react';

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="card mx-auto mt-4 grid max-w-4xl overflow-hidden md:grid-cols-2">
      <div className="hidden flex-col justify-center gap-6 border-r border-line bg-[#e5eedf] p-10 text-[#2f4a25] md:flex">
        <div className="grid grid-cols-2 gap-4">
          {['wireless-headphones', 'running-shoes', 'clean-code', 'coffee-maker'].map((slug) => (
            <img key={slug} src={`/products/${slug}.jpg`} alt="" className="aspect-square w-full rounded-2xl" />
          ))}
        </div>
        <p className="text-sm font-medium">Good things, delivered to your door.</p>
      </div>
      <div className="min-w-0 p-6 md:p-10">
        <h1 className="page-title">{title}</h1>
        <p className="mt-2 mb-6 text-sm text-slate-500">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
