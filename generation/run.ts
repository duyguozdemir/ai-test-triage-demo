/**
 * Runs the generated tests for the cases in the spreadsheet: npm run gen:run [-- --file cases.xlsx] [IDs]
 *   generation/generated           -> results/run-standard.json, run-problem.json
 *   generation/generated-repaired  -> results/repaired/run-*.json (only if repair.ts produced files)
 *   --repaired-only: skip the first-attempt set (used by gen:repair, so the first-attempt
 *   results stay the ones the repair was based on)
 *
 * Every test runs with standard_user. Only cases with an entry in expected-generation.json
 * also run with problem_user, because only those can be scored.
 * Failing tests are expected; they don't stop the chain.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { GEN_DIR, RESULTS_DIR, fileId, parseArgs, readCases, readExpectations, selectCases } from './lib';

const { file, map, ids } = parseArgs();
const cases = selectCases(await readCases(file, map), ids);
const exp = readExpectations();

const sets = [
  { dir: path.join(GEN_DIR, 'generated'), out: RESULTS_DIR },
  { dir: path.join(GEN_DIR, 'generated-repaired'), out: path.join(RESULTS_DIR, 'repaired') },
];
const users = [
  { user: 'standard', cases },
  { user: 'problem', cases: cases.filter((c) => exp[c.id]) },
];
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const repairedOnly = process.argv.includes('--repaired-only');
for (const { dir, out } of repairedOnly ? sets.slice(1) : sets) {
  for (const { user, cases: forUser } of users) {
    const report = path.join(out, `run-${user}.json`);
    const present = forUser.filter((c) => fs.existsSync(path.join(dir, `${fileId(c.id)}.spec.ts`)));
    if (!present.length) {
      fs.rmSync(report, { force: true }); // no stale results for a set that no longer exists
      continue;
    }
    console.log(`\n▶ ${path.relative(process.cwd(), dir)}: ${present.length} test(s) with ${user}_user`);
    // Positional args are regexes on the file path; anchor them so TC-1 doesn't match TC-10
    const filters = present.map((c) => `[\\\\/]${escape(fileId(c.id))}\\.spec\\.ts$`);
    spawnSync('npx', ['playwright', 'test', '-c', 'playwright.generation.config.ts', ...filters], {
      stdio: 'inherit',
      env: { ...process.env, SAUCE_USER: `${user}_user`, GEN_DIR: dir, RUN_OUTPUT: report },
    });
  }
}
