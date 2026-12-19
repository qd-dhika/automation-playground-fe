// Slow or failing API requests on purpose, so a test can practise timeouts, retries and error states.
// The page address starts it (/?delay=2000, /products/x?fail=503) and it stays for the browser tab.
const KEY = 'simulation';

export interface Simulation {
  delay?: string;
  fail?: string;
}

// The same limits the API applies; anything else is left out
const valid = {
  // The server caps a delay at 5000 ms, so the banner must not claim more
  delay: (v: string | null) => (v && /^\d+$/.test(v) ? String(Math.min(Number(v), 5000)) : undefined),
  fail: (v: string | null) => (v && (v.toLowerCase() === 'random' || (/^\d{3}$/.test(v) && Number(v) >= 400 && Number(v) <= 599)) ? v.toLowerCase() : undefined),
};

export function clearSimulation() {
  sessionStorage.removeItem(KEY);
}

export function getSimulation(): Simulation {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Simulation;
  } catch {
    return {};
  }
}

// Reads the page address once, when the app starts
function start() {
  const query = new URLSearchParams(window.location.search);
  if (query.get('simulate') === 'off') return clearSimulation();
  const found: Simulation = { delay: valid.delay(query.get('delay')), fail: valid.fail(query.get('fail')) };
  if (found.delay || found.fail) sessionStorage.setItem(KEY, JSON.stringify(found));
}
start();

// The payment page and the Lab are never slowed down
export function simulationApplies(pathname = window.location.pathname) {
  return !/^\/(pay|lab)(\/|$)/.test(pathname);
}

export function turnOffSimulation() {
  clearSimulation();
  const query = new URLSearchParams(window.location.search);
  for (const name of ['delay', 'fail', 'simulate']) query.delete(name);
  const rest = query.toString();
  window.location.replace(window.location.pathname + (rest ? `?${rest}` : '') + window.location.hash);
}
