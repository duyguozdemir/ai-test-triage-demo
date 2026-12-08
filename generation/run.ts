/**
 * Runs the generated tests with both users: npm run gen:run
 *   generation/generated           -> results/run-standard.json, run-problem.json
 *   generation/generated-repaired  -> results/repaired/run-*.json (only if repair.ts produced files)
 *   --repaired-only: skip the first-attempt set (used by gen:repair, so the first-attempt
 *   results stay the ones the repair was based on)
 * Failing tests are expected; they don't stop the chain.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { GEN_DIR, RESULTS_DIR } from './lib';

const sets = [
  { dir: path.join(GEN_DIR, 'generated'), out: RESULTS_DIR },
  { dir: path.join(GEN_DIR, 'generated-repaired'), out: path.join(RESULTS_DIR, 'repaired') },
];

const repairedOnly = process.argv.includes('--repaired-only');
for (const { dir, out } of repairedOnly ? sets.slice(1) : sets) {
  const hasTests = fs.existsSync(dir) && fs.readdirSync(dir).some((f) => f.endsWith('.spec.ts'));
  for (const user of ['standard', 'problem']) {
    const report = path.join(out, `run-${user}.json`);
    if (!hasTests) {
      fs.rmSync(report, { force: true }); // no stale results for a set that no longer exists
      continue;
    }
    console.log(`\n▶ ${path.relative(process.cwd(), dir)} with ${user}_user`);
    spawnSync('npx', ['playwright', 'test', '-c', 'playwright.generation.config.ts'], {
      stdio: 'inherit',
      env: { ...process.env, SAUCE_USER: `${user}_user`, GEN_DIR: dir, RUN_OUTPUT: report },
    });
  }
}
