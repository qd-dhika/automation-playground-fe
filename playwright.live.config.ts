import { defineConfig } from '@playwright/test';

// Tests against a running shop (see ci/docker-compose.yml), not against the mocked API.
export default defineConfig({
  testDir: './e2e-live',
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: process.env.BASE_URL ?? 'http://localhost:8080', viewport: { width: 1440, height: 900 }, trace: 'retain-on-failure' },
});
