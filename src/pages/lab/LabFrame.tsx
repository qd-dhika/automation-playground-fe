import { useState } from 'react';
import { useParams } from 'react-router-dom';

// Content of the nested iframes on /lab (route /lab/frame/:level, shown without header or footer)
export function LabFrame() {
  const { level } = useParams();
  const [text, setText] = useState('');
  const [received, setReceived] = useState('');

  return (
    <div data-testid="lab-frame-page" className="space-y-2 p-2 text-sm">
      {level === '1' && (
        <>
          <h1 data-testid="lab-frame-title" className="font-bold">Frame level 1</h1>
          <iframe src="/lab/frame/2" title="Inner frame, level 2" data-testid="lab-nested-iframes-inner" className="h-60 w-full rounded-lg border border-line" />
        </>
      )}
      {level === '2' && (
        <>
          <h1 data-testid="lab-frame-title" className="font-bold">Frame level 2</h1>
          <label htmlFor="lab-frame-input" className="block">Text to send</label>
          <input id="lab-frame-input" data-testid="lab-frame-input" className="input" value={text} onChange={(e) => setText(e.target.value)} />
          <button type="button" data-testid="lab-frame-button" className="btn-primary" onClick={() => setReceived(text)}>Send</button>
          <p role="status" data-testid="lab-frame-result" className="min-h-5">{received && `Received: ${received}`}</p>
        </>
      )}
      {level !== '1' && level !== '2' && <p>Unknown frame</p>}
    </div>
  );
}
