import { defineConfig, devices } from '@playwright/test';

/**
 * PR test scope experiment: npm run scope:truth sets everything through the environment.
 * SCOPE_APP_DIR is the app version under test, SCOPE_COVERAGE=1 means each test starts its own server
 * (pr-test-scope/coverage-fixture.ts). BUGS=off removes the two deliberate defects of the flaky module.
 */
const port = Number(process.env.SCOPE_PORT ?? 4500);
const appDir = process.env.SCOPE_APP_DIR ?? 'flaky/app';
const coverage = process.env.SCOPE_COVERAGE === '1';

export default defineConfig({
  testDir: process.env.SCOPE_TESTS_DIR ?? './pr-test-scope/tests',
  outputDir: process.env.SCOPE_OUTPUT_DIR ?? './test-results',
  timeout: 30_000,
  retries: 0,
  fullyParallel: true,
  workers: 4,
  // `--list` only prints tests; it must not overwrite a report
  reporter: process.argv.includes('--list') || !process.env.RUN_OUTPUT ? [['list']] : [['json', { outputFile: process.env.RUN_OUTPUT }]],
  use: { baseURL: `http://localhost:${port}`, actionTimeout: 5_000 },
  webServer: coverage
    ? undefined
    : {
        command: `node "${appDir}/server.js"`,
        url: `http://localhost:${port}/api/me`,
        env: { PORT: String(port), BUGS: 'off' },
        reuseExistingServer: false,
        stdout: 'ignore',
      },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
