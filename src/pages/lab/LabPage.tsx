import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { interactions } from './interactions';
import { structure } from './structure';
import { timing } from './timing';
import type { Exercise, LabGroup } from './types';

const GROUPS: [LabGroup, string, string, Exercise[]][] = [
  ['interactions', 'Interactions', 'Things a user does with the mouse, keyboard and browser.', interactions],
  ['structure', 'Page structure', 'Elements that are hard to reach: other documents, hidden roots, ids that change.', structure],
  ['timing', 'Timing', 'Things that are not there yet, or that keep changing. Wait for a condition, never for a fixed time.', timing],
];

export function LabPage() {
  const { hash } = useLocation();
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash]);

  return (
    <div data-testid="lab-page" className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="page-title">Lab</h1>
        <p className="mt-1 text-sm text-muted">
          Small exercises for tricky parts of test automation. No login needed, and nothing is sent to the server.
        </p>
        <nav aria-label="Lab sections" className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {GROUPS.map(([group, title]) => (
            <a key={group} href={`#group-${group}`} data-testid={`lab-nav-${group}`} className="font-medium text-primary hover:underline">{title}</a>
          ))}
        </nav>
      </div>

      {GROUPS.map(([group, title, about, exercises]) => (
        <section key={group} id={`group-${group}`} data-testid={`lab-group-${group}`} className="scroll-mt-44 space-y-3 md:scroll-mt-24">
          <div>
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="text-sm text-muted">{about}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {exercises.map(({ id, title: name, task, Component }) => (
              <article key={id} id={id} data-testid={`lab-${id}`} className="card scroll-mt-44 space-y-3 p-4 md:scroll-mt-24">
                <h3 className="font-semibold">{name}</h3>
                <p className="text-sm text-muted">{task}</p>
                <div className="rounded-xl border border-line p-3 text-sm"><Component /></div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
