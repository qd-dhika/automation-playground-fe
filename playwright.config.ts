import { defineConfig } from '@playwright/test';

// A different E2E_PORT gives a run its own build folder, so two runs can work side by side
const port = Number(process.env.E2E_PORT ?? 4173);
const outDir = `dist-e2e-${port}`;

export default defineConfig({
  testDir: './e2e',
  outputDir: `test-results/${port}`,
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: `http://localhost:${port}`, viewport: { width: 1440, height: 900 } },
  webServer: {
    command: `npm run build -- --outDir ${outDir} && npm run preview -- --outDir ${outDir} --port ${port} --strictPort --bypass-lock`,
    url: `http://localhost:${port}`,
    env: { VITE_API_URL: '/api' },
    timeout: 120_000,
    reuseExistingServer: false,
  },
});
