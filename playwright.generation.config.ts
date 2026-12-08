import { defineConfig, devices } from '@playwright/test';

/**
 * Part 3: runs the AI-generated tests. npm run gen:run
 * GEN_DIR switches between first attempt and repaired tests; RUN_OUTPUT sets the JSON report path.
 */
export default defineConfig({
  testDir: process.env.GEN_DIR ?? './generation/generated',
  timeout: 30_000,
  retries: 0,
  fullyParallel: true,
  reporter: [['list'], ['json', { outputFile: process.env.RUN_OUTPUT ?? 'generation/results/run.json' }]],
  use: { actionTimeout: 10_000 },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
