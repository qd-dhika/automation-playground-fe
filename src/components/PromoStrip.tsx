export function PromoStrip() {
  return (
    <div data-testid="promo-strip" className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl bg-primary px-4 py-3 text-white">
      <p className="text-sm font-semibold">Free regular shipping on every order</p>
      <p className="text-sm">Demo store: no real payments are taken</p>
    </div>
  );
}
