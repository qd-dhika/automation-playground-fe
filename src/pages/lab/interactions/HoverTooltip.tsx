import { useEffect, useId, useRef, useState } from 'react';

export function HoverTooltip() {
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tipId = useId();

  // The short delay is the point of the exercise: the tooltip is not there right after hover
  const show = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(true), 300);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setVisible(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="relative inline-block pb-12">
      <button
        type="button"
        data-testid="lab-hover-tooltip-target"
        className="btn-soft"
        aria-describedby={visible ? tipId : undefined}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        Save draft
      </button>
      {visible && (
        <div
          role="tooltip"
          id={tipId}
          data-testid="lab-hover-tooltip-text"
          className="absolute left-0 top-full mt-1 whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-xs text-white"
        >
          Saved to your drafts
        </div>
      )}
    </div>
  );
}
