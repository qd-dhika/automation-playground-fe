interface Props {
  /** Average from 1 to 5, or null when nothing was rated */
  value: number | null;
  count: number;
  testId?: string;
  size?: 'sm' | 'lg';
}

const label = (value: number) => `Rated ${value} out of 5`;

/** Stars read aloud as "Rated 4 out of 5"; filled and empty stars differ in shape, not only in colour. */
export function Stars({ value, size = 'sm' }: { value: number; size?: 'sm' | 'lg' }) {
  const filled = Math.round(value);
  return (
    <span role="img" aria-label={label(value)} className={`inline-flex ${size === 'lg' ? 'text-2xl' : 'text-sm'} leading-none text-[#b7791f]`}>
      {[1, 2, 3, 4, 5].map((n) => <span key={n} aria-hidden="true">{n <= filled ? '★' : '☆'}</span>)}
    </span>
  );
}

export function StarRating({ value, count, testId, size }: Props) {
  return (
    <span data-testid={testId} className="inline-flex items-center gap-1.5">
      {value === null ? (
        <span className="text-xs text-muted">No reviews yet</span>
      ) : (
        <>
          <Stars value={value} size={size} />
          <span className="text-xs text-muted">{value.toFixed(1)} ({count})</span>
        </>
      )}
    </span>
  );
}
