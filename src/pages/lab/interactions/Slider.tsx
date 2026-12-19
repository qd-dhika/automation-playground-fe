import { useId, useState } from 'react';

export function Slider() {
  const [value, setValue] = useState(0);
  const id = useId();
  return (
    <div className="space-y-3">
      <label htmlFor={id} className="block font-medium">Volume</label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="w-full accent-primary"
      />
      <p>Value: <output data-testid="lab-slider-value" htmlFor={id} className="font-semibold">{value}</output></p>
      <div className="flex flex-wrap gap-2">
        {[0, 50, 100].map((n) => (
          <button key={n} type="button" data-testid={`lab-slider-set-${n}`} className="btn-soft" onClick={() => setValue(n)}>
            Set to {n}
          </button>
        ))}
      </div>
    </div>
  );
}
