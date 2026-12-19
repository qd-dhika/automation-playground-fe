import { useEffect, useId, useRef, useState } from 'react';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const pad = (n: number) => String(n).padStart(2, '0');

export function DatePicker() {
  const today = new Date();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [value, setValue] = useState('');
  const wrapper = useRef<HTMLDivElement>(null);
  const fieldId = useId();

  // Close when the user clicks anywhere else
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapper.current && !wrapper.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const openPicker = () => {
    // Open on the chosen month, or on the current one when nothing is chosen
    if (value) setView({ year: Number(value.slice(0, 4)), month: Number(value.slice(5, 7)) - 1 });
    else setView({ year: today.getFullYear(), month: today.getMonth() });
    setOpen(true);
  };

  const shift = (delta: number) => {
    const d = new Date(view.year, view.month + delta, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() });
  };

  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const leading = (new Date(view.year, view.month, 1).getDay() + 6) % 7; // weeks start on Monday

  return (
    <div
      ref={wrapper}
      className="relative space-y-2"
      onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
    >
      <label htmlFor={fieldId} className="block font-medium">Date</label>
      <input
        id={fieldId}
        readOnly
        className="input"
        placeholder="YYYY-MM-DD"
        value={value}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={openPicker}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); openPicker(); } }}
      />
      {open && (
        <div role="dialog" aria-label="Choose date" className="card z-10 w-full max-w-72 space-y-2 p-3 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <button type="button" className="btn-soft px-3 py-1.5" aria-label="Previous month" onClick={() => shift(-1)}>&lsaquo;</button>
            <span data-testid="lab-date-picker-month" aria-live="polite" className="font-semibold">{MONTHS[view.month]} {view.year}</span>
            <button type="button" className="btn-soft px-3 py-1.5" aria-label="Next month" onClick={() => shift(1)}>&rsaquo;</button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted" aria-hidden="true">
            {WEEKDAYS.map((d) => <span key={d}>{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: leading }, (_, i) => <span key={`gap-${i}`} />)}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const iso = `${view.year}-${pad(view.month + 1)}-${pad(day)}`;
              return (
                <button
                  key={day}
                  type="button"
                  aria-label={`${day} ${MONTHS[view.month]} ${view.year}`}
                  aria-pressed={value === iso}
                  className={`rounded-lg py-1.5 text-sm hover:bg-slate-100 ${value === iso ? 'bg-primary font-semibold text-white hover:bg-primary' : ''}`}
                  onClick={() => { setValue(iso); setOpen(false); }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <p>Chosen: <span data-testid="lab-date-picker-value" className="font-semibold">{value || 'No date chosen'}</span></p>
    </div>
  );
}
