import { defineConfig, devices } from '@playwright/test';

/**
 * The site deploys under a base path (`/~vpatel4/portfolio`), so every test
 * navigates with routes relative to that base. The preview server is what the
 * university host will serve, not the dev server.
 */
const PORT = 4321;
const BASE = `http://localhost:${PORT}/~vpatel4/portfolio/`;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : [['list']],
  use: {
    baseURL: BASE,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 740 } } },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url: `${BASE}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      ASTRO_TELEMETRY_DISABLED: '1',
    },
  },
});
