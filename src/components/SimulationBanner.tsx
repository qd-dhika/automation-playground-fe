import { useLocation } from 'react-router-dom';
import { getSimulation, simulationApplies, turnOffSimulation } from '../lib/simulation';

export function SimulationBanner() {
  const { pathname } = useLocation();
  const { delay, fail } = getSimulation();
  if ((!delay && !fail) || !simulationApplies(pathname)) return null;

  const parts = [delay && `delay ${delay} ms`, fail && `fail ${fail}`].filter(Boolean).join(', ');
  return (
    <div data-testid="sim-banner" role="status" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-amber-300 bg-amber-100 px-4 py-1.5 text-sm text-amber-900">
      <span>Simulation on: {parts}</span>
      <button type="button" data-testid="sim-off-btn" onClick={turnOffSimulation} className="btn-soft px-2! py-0.5!">Turn off</button>
    </div>
  );
}
