/**
 * Replaces '@playwright/test' in the temporary copy of the tests used for coverage.
 * Every test gets its own app server, so the server coverage belongs to that test only.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test as base, expect } from '@playwright/test';

export type { Page } from '@playwright/test';
export { expect };

export const test = base.extend<{ server: string; collect: void }>({
  server: async ({}, use, info) => {
    const port = Number(process.env.SCOPE_PORT) + info.parallelIndex;
    const dir = path.join(process.env.SCOPE_COVERAGE_DIR!, `${info.testId}-${info.repeatEachIndex}`);
    fs.mkdirSync(dir, { recursive: true });
    const child = spawn(
      process.execPath,
      ['--import', path.join(process.env.SCOPE_MODULE_DIR!, 'exit-on-sigterm.mjs'), path.join(process.env.SCOPE_APP_DIR!, 'server.js')],
      { env: { ...process.env, PORT: String(port), BUGS: 'off', NODE_V8_COVERAGE: dir }, stdio: ['ignore', 'pipe', 'inherit'] },
    );
    const exited = new Promise((resolve) => child.once('exit', resolve));
    await Promise.race([
      new Promise((resolve) => child.stdout.once('data', resolve)),
      exited.then(() => { throw new Error(`app server did not start on port ${port}`); }),
    ]);
    await use(`http://localhost:${port}`);
    child.kill('SIGTERM');
    await exited;
  },
  baseURL: async ({ server }, use) => { await use(server); },
  collect: [
    async ({ page }, use, info) => {
      const visited = new Set<string>();
      page.on('request', (r) => { if (r.resourceType() === 'document') visited.add(new URL(r.url()).pathname); });
      await page.coverage.startJSCoverage({ resetOnNavigation: false });
      await use();
      const scripts = await page.coverage.stopJSCoverage();
      fs.writeFileSync(
        path.join(process.env.SCOPE_COVERAGE_DIR!, `${info.testId}-${info.repeatEachIndex}.json`),
        JSON.stringify({ test: `${path.basename(info.file)} › ${info.title}`, visited: [...visited], scripts: scripts.map(({ source, functions }) => ({ source, functions })) }),
      );
    },
    { auto: true },
  ],
});
