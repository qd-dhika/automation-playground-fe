export function NewWindow() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* noopener is safe here: the popup only closes itself and never needs window.opener */}
      <a href="/lab/popup" target="_blank" rel="noopener" data-testid="lab-new-window-link" className="btn-soft">
        Open in a new tab
      </a>
      <button type="button" data-testid="lab-new-window-button" className="btn-soft" onClick={() => window.open('/lab/popup', '_blank')}>
        Open with window.open
      </button>
    </div>
  );
}
