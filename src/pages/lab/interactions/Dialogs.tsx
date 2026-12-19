import { useState } from 'react';

export function Dialogs() {
  const [result, setResult] = useState('Nothing yet');
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" data-testid="lab-dialogs-alert" className="btn-soft" onClick={() => { window.alert('Hello from the Lab'); setResult('Alert closed'); }}>
          Show alert
        </button>
        <button type="button" data-testid="lab-dialogs-confirm" className="btn-soft" onClick={() => setResult(`Confirm: ${window.confirm('Are you sure?') ? 'accepted' : 'dismissed'}`)}>
          Show confirm
        </button>
        <button
          type="button"
          data-testid="lab-dialogs-prompt"
          className="btn-soft"
          onClick={() => {
            const answer = window.prompt('What is your name?');
            setResult(answer === null ? 'Prompt: cancelled' : `Prompt: ${answer}`);
          }}
        >
          Show prompt
        </button>
      </div>
      <p role="status" data-testid="lab-dialogs-result" className="font-medium">{result}</p>
    </div>
  );
}
