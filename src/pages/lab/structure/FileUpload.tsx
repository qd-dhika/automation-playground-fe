import { useState, type ChangeEvent, type DragEvent } from 'react';

interface Picked { name: string; size: number; type: string; preview?: string }

async function describe(file: File): Promise<Picked> {
  const isText = file.type.startsWith('text/') || file.type === 'application/json';
  // Only the first 100 characters are shown, so slice before decoding a possibly large file
  const preview = isText ? (await file.slice(0, 400).text()).slice(0, 100) : undefined;
  return { name: file.name, size: file.size, type: file.type || 'unknown', preview };
}

/** Reads files in the browser only; nothing is uploaded anywhere. */
export function FileUpload() {
  const [files, setFiles] = useState<Picked[]>([]);
  const [round, setRound] = useState(0);
  const [over, setOver] = useState(false);

  async function take(list: FileList | null) {
    setFiles(await Promise.all(Array.from(list ?? [], describe)));
  }
  function drop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    void take(e.dataTransfer.files);
  }

  return (
    <div className="space-y-3">
      <label className="block font-medium" htmlFor="lab-file-upload-input">Choose files</label>
      {/* A new key empties the native input on Clear, which cannot be done through state alone */}
      <input key={round} id="lab-file-upload-input" type="file" multiple data-testid="lab-file-upload-input" className="input"
        onChange={(e: ChangeEvent<HTMLInputElement>) => void take(e.target.files)} />
      <div role="group" aria-label="Drop files here" data-testid="lab-file-upload-drop"
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}
        className={`rounded-xl border-2 border-dashed px-3 py-6 text-center text-muted ${over ? 'border-primary bg-slate-50' : 'border-line'}`}>
        Drop files here
      </div>
      <button type="button" className="btn-soft" onClick={() => { setFiles([]); setRound((n) => n + 1); }}>Clear</button>
      <ul className="space-y-2">
        {files.map((f, i) => (
          <li key={`${f.name}-${i}`} className="rounded-xl border border-line p-2">
            <p>Name: <span data-testid="lab-file-upload-name" className="break-all font-medium">{f.name}</span></p>
            <p>Size (bytes): <span data-testid="lab-file-upload-size">{f.size}</span></p>
            <p>Type: <span data-testid="lab-file-upload-type">{f.type}</span></p>
            {f.preview !== undefined && <p>Preview: <span data-testid="lab-file-upload-preview" className="break-all font-mono">{f.preview}</span></p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
