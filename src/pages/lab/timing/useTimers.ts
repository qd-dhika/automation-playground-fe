import { useCallback, useEffect, useRef } from 'react';

/**
 * Timeouts and intervals that are all cancelled on unmount, so no state is set on a gone component.
 * `clear()` drops everything that is pending (used by Reset).
 */
export function useTimers() {
  const ids = useRef<{ timeouts: number[]; intervals: number[] }>({ timeouts: [], intervals: [] });

  const clear = useCallback(() => {
    ids.current.timeouts.forEach(window.clearTimeout);
    ids.current.intervals.forEach(window.clearInterval);
    ids.current = { timeouts: [], intervals: [] };
  }, []);

  useEffect(() => clear, [clear]);

  const after = useCallback((fn: () => void, ms: number) => {
    ids.current.timeouts.push(window.setTimeout(fn, ms));
  }, []);

  const every = useCallback((fn: () => void, ms: number) => {
    ids.current.intervals.push(window.setInterval(fn, ms));
  }, []);

  return { after, every, clear };
}
