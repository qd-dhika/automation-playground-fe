import { useState } from 'react';

type Place = 'start' | 'a' | 'b';

const ZONE_LABEL: Record<'a' | 'b', string> = { a: 'Zone A', b: 'Zone B' };

export function DragDrop() {
  const [place, setPlace] = useState<Place>('start');
  const [over, setOver] = useState<Place | null>(null);

  // The item is rendered inside whichever zone currently holds it
  const item = (
    <div
      draggable
      data-testid="lab-drag-drop-item"
      onDragStart={(e) => e.dataTransfer.setData('text/plain', 'lab-item')}
      className="cursor-grab rounded-lg bg-primary px-3 py-2 text-center text-sm font-semibold text-white"
    >
      Drag me
    </div>
  );

  const zone = (id: Place, label: string, testId: string) => (
    <div
      key={id}
      data-testid={testId}
      role="group"
      aria-label={label}
      // preventDefault on dragover is what makes an element a valid drop target
      onDragOver={(e) => { e.preventDefault(); setOver(id); }}
      onDragLeave={() => setOver(null)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(null);
        if (e.dataTransfer.getData('text/plain') === 'lab-item') setPlace(id);
      }}
      className={`flex min-h-20 flex-col gap-2 rounded-xl border-2 border-dashed p-2 ${over === id ? 'border-primary bg-primary/10' : 'border-line'}`}
    >
      <span className="text-xs font-semibold text-muted">{label}</span>
      {place === id && item}
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {zone('start', 'Start', 'lab-drag-drop-start')}
        {zone('a', ZONE_LABEL.a, 'lab-drag-drop-zone-a')}
        {zone('b', ZONE_LABEL.b, 'lab-drag-drop-zone-b')}
      </div>
      {/* Keyboard alternative: the same state, reachable without a mouse */}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-soft" onClick={() => setPlace('a')}>Move to Zone A</button>
        <button type="button" className="btn-soft" onClick={() => setPlace('b')}>Move to Zone B</button>
        <button type="button" data-testid="lab-drag-drop-reset" className="btn-soft" onClick={() => setPlace('start')}>Reset</button>
      </div>
      <p role="status" data-testid="lab-drag-drop-result" className="font-medium">
        {place === 'start' ? 'Not dropped yet' : `Dropped in ${ZONE_LABEL[place]}`}
      </p>
    </div>
  );
}
