import { useEffect, useRef, useState } from 'react';
import { useTimers } from './useTimers';

// Element that appears late, infinite scroll, loading bar, content that changes by itself.
// Every delay is fixed and written in the card text, so a test can rely on it.

export function DelayedElement() {
  const { after } = useTimers();
  const [waiting, setWaiting] = useState(false);
  const [message, setMessage] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const start = () => {
    setWaiting(true);
    after(() => {
      setMessage(true);
      setWaiting(false);
    }, 3000);
  };
  const reveal = () => {
    setRevealing(true);
    after(() => setRevealed(true), 2000);
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <p className="text-xs text-muted">The message is added to the page 3 seconds after Start. Before that it is not in the DOM.</p>
        <button type="button" className="btn-primary" data-testid="lab-delayed-element-start" disabled={waiting || message} onClick={start}>Start</button>
        {message && <p className="alert-success" data-testid="lab-delayed-element-message">Hello after 3 seconds</p>}
      </div>
      <div className="space-y-2">
        <p className="text-xs text-muted">This box is always in the DOM, but hidden (visibility: hidden) until 2 seconds after Reveal.</p>
        <button type="button" className="btn-soft" data-testid="lab-delayed-element-reveal" disabled={revealing} onClick={reveal}>Reveal</button>
        <p className={`alert-success ${revealed ? '' : 'invisible'}`} data-testid="lab-delayed-element-hidden">I was here all along</p>
      </div>
    </div>
  );
}

const PAGE = 10;
const MAX = 50;

export function InfiniteScroll() {
  const { after } = useTimers();
  const [count, setCount] = useState(PAGE);
  const [loading, setLoading] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const done = count >= MAX;

  // Watch the sentinel inside the box; seeing it near the bottom asks for the next page
  useEffect(() => {
    const el = sentinel.current;
    if (!el || done || loading) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setLoading(true);
        after(() => {
          setCount((c) => Math.min(MAX, c + PAGE));
          setLoading(false);
        }, 1000);
      },
      { root: box.current, rootMargin: '0px 0px 40px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [done, loading, after]);

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">Shows 10 items. Scroll to the bottom of the box and 10 more load after 1 second, up to 50.</p>
      <p className="text-sm">Items loaded: <strong data-testid="lab-infinite-scroll-count">{count}</strong></p>
      <div ref={box} tabIndex={0} aria-label="Infinite list" data-testid="lab-infinite-scroll-box" className="h-48 overflow-y-auto rounded-xl border border-line">
        <ul>
          {Array.from({ length: count }, (_, i) => (
            <li key={i} data-testid="lab-infinite-scroll-item" className="border-b border-line px-3 py-2 last:border-b-0">Item {i + 1}</li>
          ))}
        </ul>
        {loading && <p role="status" data-testid="lab-infinite-scroll-loading" className="px-3 py-2 text-muted">Loading...</p>}
        {done && <p data-testid="lab-infinite-scroll-end" className="px-3 py-2 text-muted">No more items</p>}
        <div ref={sentinel} aria-hidden="true" className="h-px" />
      </div>
    </div>
  );
}

const PROGRESS_MS = 5000;

export function Progress() {
  const { every, clear } = useTimers();
  const [percent, setPercent] = useState(0);
  const [running, setRunning] = useState(false);

  const start = () => {
    const began = performance.now();
    setRunning(true);
    setPercent(0);
    // One step of 10% every 500 ms, worked out from the clock so a slow tab cannot stretch it
    every(() => {
      const next = Math.min(100, Math.floor((performance.now() - began) / (PROGRESS_MS / 10)) * 10);
      setPercent(next);
      if (next >= 100) {
        clear();
        setRunning(false);
      }
    }, 100);
  };
  const reset = () => {
    clear();
    setRunning(false);
    setPercent(0);
  };
  const status = running || (percent > 0 && percent < 100) ? `Working ${percent}%` : percent >= 100 ? 'Done' : 'Idle';

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">Fills from 0 to 100 in 10% steps over exactly 5 seconds. Start is disabled while it runs.</p>
      <div
        role="progressbar"
        aria-label="Progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        data-testid="lab-progress-bar"
        className="h-3 w-full overflow-hidden rounded-full bg-slate-200"
      >
        <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
      <p className="text-sm" data-testid="lab-progress-status">{status}</p>
      <div className="flex gap-2">
        <button type="button" className="btn-primary" data-testid="lab-progress-start" disabled={running} onClick={start}>Start</button>
        <button type="button" className="btn-soft" data-testid="lab-progress-reset" onClick={reset}>Reset</button>
      </div>
    </div>
  );
}

const COUNT_TO = 5;

export function CountingText() {
  const { every, clear } = useTimers();
  // 0 = not started, 1..5 = the numbers, 6 = Ready
  const [step, setStep] = useState(0);
  const [continued, setContinued] = useState(false);

  const start = () => {
    setStep(1);
    every(() => {
      setStep((s) => {
        if (s + 1 > COUNT_TO) clear();
        return Math.min(s + 1, COUNT_TO + 1);
      });
    }, 1000);
  };
  const value = step === 0 ? 'Not started' : step > COUNT_TO ? 'Ready' : String(step);

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">After Start the text shows 1, 2, 3, 4, 5 (one per second), then Ready. Continue is enabled only when it says Ready.</p>
      <p className="text-lg font-bold" aria-live="polite" data-testid="lab-counting-text-value">{value}</p>
      <div className="flex gap-2">
        <button type="button" className="btn-primary" data-testid="lab-counting-text-start" disabled={step > 0} onClick={start}>Start</button>
        <button type="button" className="btn-soft" data-testid="lab-counting-text-continue" disabled={step <= COUNT_TO} onClick={() => setContinued(true)}>Continue</button>
      </div>
      {continued && <p className="alert-success" data-testid="lab-counting-text-result">Continued</p>}
    </div>
  );
}

type Phase = 'idle' | 'moving' | 'done';

export function MovingButton() {
  const { after, clear } = useTimers();
  const [phase, setPhase] = useState<Phase>('idle');
  const [caught, setCaught] = useState(false);
  // Reduced motion: no slide, the button just jumps to the end
  const [still, setStill] = useState(false);

  const start = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setStill(reduce);
    setCaught(false);
    if (reduce) {
      setPhase('done');
      return;
    }
    setPhase('moving');
    after(() => setPhase('done'), 2000);
  };
  const reset = () => {
    clear();
    setPhase('idle');
    setCaught(false);
  };

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">After Move it, the button slides to the right for 2 seconds and then stays still. Clicking it only counts once it has stopped.</p>
      <div className="relative h-14 rounded-xl border border-line bg-slate-50">
        <button
          type="button"
          data-testid="lab-moving-button-target"
          className="btn-primary absolute top-2 w-24"
          style={{ left: phase === 'idle' ? '0.5rem' : 'calc(100% - 6.5rem)', transition: phase === 'moving' && !still ? 'left 2s linear' : 'none' }}
          onClick={() => phase === 'done' && setCaught(true)}
        >
          Catch me
        </button>
      </div>
      <div className="flex gap-2">
        <button type="button" className="btn-soft" data-testid="lab-moving-button-start" disabled={phase === 'moving'} onClick={start}>Move it</button>
        <button type="button" className="btn-soft" data-testid="lab-moving-button-reset" onClick={reset}>Reset</button>
      </div>
      {caught && <p className="alert-success" data-testid="lab-moving-button-result">Caught it</p>}
    </div>
  );
}

