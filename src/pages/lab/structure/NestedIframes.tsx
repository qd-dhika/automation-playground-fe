export function NestedIframes() {
  return (
    <iframe
      src="/lab/frame/1"
      title="Outer frame, level 1"
      data-testid="lab-nested-iframes-outer"
      className="h-[22rem] w-full rounded-lg border border-line"
    />
  );
}
