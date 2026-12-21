import { defineConfig, devices } from '@playwright/test';

/**
 * Flaky test fixing experiment: npm run flaky:calibrate / flaky:score.
 * FLAKY_TESTS_DIR picks the test folder (originals, reference fixes or a session's tests);
 * BUGS and MUTANT are passed to the app through the environment (flaky/app/variants.js).
 */
const port = Number(process.env.FLAKY_PORT ?? 4317);

export default defineConfig({
  testDir: process.env.FLAKY_TESTS_DIR ?? './flaky/tests',
  timeout: 30_000,
  retries: 0,
  fullyParallel: true,
  workers: 4,
  reporter: process.argv.includes('--list')
    ? [['list']]
    : [['dot'], ['json', { outputFile: process.env.RUN_OUTPUT ?? 'flaky/results/runs/last.json' }]],
  use: {
    baseURL: `http://localhost:${port}`,
    actionTimeout: 5_000,
  },
  webServer: {
    command: 'node flaky/app/server.js',
    url: `http://localhost:${port}/api/me`,
    env: { PORT: String(port) },
    reuseExistingServer: false,
    stdout: 'ignore',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
