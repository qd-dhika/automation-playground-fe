export const money = (value: string | number) =>
  `$${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const date = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** For a calendar day such as a delivery date: it must read the same in every time zone. */
export const calendarDate = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export const STATUS_COLOR: Record<string, string> = {
  pending: 'bg-[#f8eecb] text-[#7a5a0a]',
  processing: 'bg-[#e3eef9] text-[#1e4f7a]',
  shipped: 'bg-[#ece6f6] text-[#533f85]',
  delivered: 'bg-[#e5eedf] text-[#3f5f32]',
  cancelled: 'bg-[#f9e2e2] text-[#8f2f2f]',
};

export const apiError = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { error?: string } } }).response?.data?.error || fallback;
