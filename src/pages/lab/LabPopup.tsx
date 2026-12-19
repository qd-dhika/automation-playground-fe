// The page a new window opens on /lab (route /lab/popup, shown without header or footer)
export function LabPopup() {
  return (
    <main data-testid="lab-popup-page" className="mx-auto max-w-md space-y-3 p-6">
      <h1 className="page-title">Lab popup</h1>
      <p className="text-sm text-muted">Opened from the Lab</p>
      {/* window.close() only works because this window was opened by a script or a target="_blank" link */}
      <button type="button" data-testid="lab-popup-close" className="btn-primary" onClick={() => window.close()}>
        Close this window
      </button>
    </main>
  );
}
