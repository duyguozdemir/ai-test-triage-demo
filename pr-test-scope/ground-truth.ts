/**
 * npm run scope:truth [-- --repeat 5 --jobs 4]
 *
 * Builds the ground truth without an LLM: runs the full suite on the base version and on every scenario branch, and
 * measures on the base version which tests execute the changed code. The working tree is never switched: each version of
 * the app is exported with `git archive` into pr-test-scope/.tmp/.
 *
 * mustRun     passes every repeat on the base, fails every repeat on the branch
 * review      fails only some repeats on the branch: a human decides
 * reasonable  executes the changed code (rules in reach.ts); always includes mustRun
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { changedSpans, readCoverage, reasonableTests } from './reach';

const ROOT = path.resolve(import.meta.dirname, '..');
const MODULE = path.join(ROOT, 'pr-test-scope');
const TMP = path.join(MODULE, '.tmp');
const APP = 'flaky/app';
const COVERAGE_REPEATS = 3;

const { values } = parseArgs({ options: { repeat: { type: 'string', default: '5' }, jobs: { type: 'string', default: '4' } } });
const repeat = Number(values.repeat);
const jobs = Number(values.jobs);
if (!Number.isInteger(repeat) || repeat < 1 || !Number.isInteger(jobs) || jobs < 1) throw new Error('--repeat and --jobs must be positive whole numbers');

interface Scenario { branch: string; kind: string; predictedMustRun: string[] }
const { scenarios } = JSON.parse(fs.readFileSync(path.join(MODULE, 'scenarios.json'), 'utf8')) as { scenarios: Scenario[] };
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

type Results = Map<string, { passed: number; runs: number; error?: string }>;

function exportApp(name: string, commit: string): string {
  const dir = path.join(TMP, 'apps', name);
  fs.mkdirSync(dir, { recursive: true });
  const tar = execFileSync('git', ['archive', commit, APP], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
  execFileSync('tar', ['-x', '-C', dir], { input: tar });
  return path.join(dir, APP);
}

function playwright(name: string, repeats: number, env: Record<string, string>): Promise<Results> {
  const report = path.join(TMP, 'runs', `${name}.json`);
  return new Promise((resolve, reject) => {
    const child = spawn('npx', ['playwright', 'test', '-c', 'playwright.scope.config.ts', '--repeat-each', String(repeats)], {
      cwd: ROOT,
      env: { ...process.env, RUN_OUTPUT: report, SCOPE_OUTPUT_DIR: path.join(TMP, 'test-results', name), ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let log = '';
    child.stdout.on('data', (d) => (log += d));
    child.stderr.on('data', (d) => (log += d));
    child.on('close', () => {
      if (!fs.existsSync(report)) return reject(new Error(`${name}: no Playwright report\n${log.slice(-2000)}`));
      const data = JSON.parse(fs.readFileSync(report, 'utf8'));
      if (data.errors?.length) return reject(new Error(`${name}: ${data.errors[0].message}`));
      const results: Results = new Map();
      const walk = (suite: any) => {
        for (const s of suite.suites ?? []) walk(s);
        for (const spec of suite.specs ?? [])
          for (const t of spec.tests)
            for (const r of t.results) {
              const id = `${path.basename(spec.file)} › ${spec.title}`;
              const entry = results.get(id) ?? { passed: 0, runs: 0 };
              entry.runs++;
              if (r.status === 'passed') entry.passed++;
              else entry.error ??= String(r.error?.message ?? r.status).replace(/\u001b\[[0-9;]*m/g, '').replace(/\s*\n\s*/g, ' | ').slice(0, 300);
              results.set(id, entry);
            }
      };
      walk(data);
      const short = [...results].filter(([, r]) => r.runs !== repeats).map(([id]) => id);
      if (!results.size || short.length) return reject(new Error(`${name}: missing repeats for ${short.join(', ') || 'every test'}`));
      console.log(`  ${name.padEnd(9)} ${Math.round(data.stats.duration / 1000)}s, ${[...results.values()].filter((r) => r.passed < r.runs).length} of ${results.size} tests failing`);
      resolve(results);
    });
  });
}

fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(path.join(TMP, 'runs'), { recursive: true });

const commits = scenarios.map((s) => git('rev-parse', '--verify', `${s.branch}^{commit}`).trim());
const bases = new Set(commits.map((c) => git('merge-base', 'main', c).trim()));
if (bases.size !== 1) throw new Error('the scenario branches do not share one base commit');
const base = [...bases][0];
const baseApp = exportApp('base', base);

// --- which code each test executes on the base version
console.log(`Base ${base.slice(0, 7)} · repeat ${repeat} · ${jobs} suites at a time`);
const covTests = path.join(TMP, 'coverage-tests');
const covDir = path.join(TMP, 'coverage');
fs.mkdirSync(covTests);
fs.mkdirSync(covDir);
for (const f of fs.readdirSync(path.join(MODULE, 'tests'))) {
  const text = fs.readFileSync(path.join(MODULE, 'tests', f), 'utf8');
  fs.writeFileSync(path.join(covTests, f), text.replaceAll(`'@playwright/test'`, `'../../coverage-fixture'`));
}
const covRun = await playwright('coverage', COVERAGE_REPEATS, {
  SCOPE_COVERAGE: '1', SCOPE_TESTS_DIR: covTests, SCOPE_COVERAGE_DIR: covDir, SCOPE_MODULE_DIR: MODULE, SCOPE_APP_DIR: baseApp, SCOPE_PORT: '4600',
});
if ([...covRun.values()].some((r) => r.passed < r.runs)) throw new Error('a test failed during the coverage run');
const coverage = readCoverage(covDir, baseApp);
if (coverage.size !== covRun.size) throw new Error(`coverage for ${coverage.size} of ${covRun.size} tests`);

// --- the full suite on every version
const versions = [{ name: 'base', app: baseApp }, ...scenarios.map((s, i) => ({ name: s.branch, app: exportApp(s.branch, commits[i]) }))];
const runs = new Map<string, Results>();
const queue = versions.map((v, i) => ({ ...v, port: 4500 + i }));
await Promise.all(Array.from({ length: jobs }, async () => {
  for (let v = queue.shift(); v; v = queue.shift()) runs.set(v.name, await playwright(v.name, repeat, { SCOPE_APP_DIR: v.app, SCOPE_PORT: String(v.port) }));
}));

const baseRun = runs.get('base')!;
const unstableBase = [...baseRun].filter(([, r]) => r.passed < r.runs).map(([id]) => id);
if (unstableBase.length) throw new Error(`failing on the base version, no ground truth written: ${unstableBase.join(', ')}`);
const tests = [...baseRun.keys()].sort();

const diffDir = path.join(MODULE, 'diffs');
fs.mkdirSync(diffDir, { recursive: true });
const same = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join('\n') === [...b].sort().join('\n');

const out = scenarios.map((s, i) => {
  const range = [`--relative=${APP}`, base, commits[i]];
  fs.writeFileSync(path.join(diffDir, `${s.branch}.diff`), git('diff', '--no-ext-diff', '--no-color', ...range));
  const files = git('diff', '--name-only', ...range).trim().split('\n');
  const outside = git('diff', '--name-only', base, commits[i]).trim().split('\n').filter((f) => !f.startsWith(`${APP}/`));
  if (outside.length) throw new Error(`${s.branch} changes files outside the app: ${outside.join(', ')}`);
  const run = runs.get(s.branch)!;
  const mustRun = tests.filter((t) => run.get(t)!.passed === 0);
  const review = tests.filter((t) => run.get(t)!.passed > 0 && run.get(t)!.passed < repeat);
  const reach = reasonableTests(changedSpans(git('diff', '-U0', '--no-ext-diff', '--no-color', ...range), baseApp), coverage, baseApp);
  return {
    branch: s.branch,
    commit: commits[i],
    title: git('log', '-1', '--format=%s', commits[i]).trim(),
    kind: s.kind,
    files,
    mustRun,
    reasonable: tests.filter((t) => reach.tests.includes(t) || mustRun.includes(t)),
    review,
    checks: {
      predictionHolds: same(mustRun, s.predictedMustRun),
      mustRunNotReached: mustRun.filter((t) => !reach.tests.includes(t)),
      reachUnstable: reach.unstable,
      backgroundOnly: reach.background,
    },
    failures: Object.fromEntries([...mustRun, ...review].map((t) => [t, { passed: `${run.get(t)!.passed}/${repeat}`, error: run.get(t)!.error }])),
  };
});

fs.writeFileSync(path.join(MODULE, 'ground-truth.json'), `${JSON.stringify({ base, repeat, coverageRepeats: COVERAGE_REPEATS, tests, scenarios: out }, null, 2)}\n`);

const list = (ids: string[]) => ids.map((t) => t.replace(/^(.+)\.spec\.ts › /, '$1: ')).join('<br>') || '–';
const md = `# PR test scope: ground truth

Base \`${base.slice(0, 7)}\` · ${tests.length} tests · repeat ${repeat} · no LLM involved

| Branch | PR title | Kind | Must run | Reasonable to run | Prediction |
|---|---|---|---|---|---|
${out.map((s) => `| ${s.branch} | ${s.title} | ${s.kind} | **${s.mustRun.length}**<br>${list(s.mustRun)} | **${s.reasonable.length}**<br>${list(s.reasonable)} | ${s.checks.predictionHolds ? 'holds' : '**differs**'} |`).join('\n')}

- **Must run**: passes ${repeat}/${repeat} on the base, fails ${repeat}/${repeat} on the branch.
- **Reasonable to run**: executes the changed code on the base version (rules in \`reach.ts\`). Includes every must-run test.
- **Needs review** (fails only some repeats): ${out.flatMap((s) => s.review.map((t) => `${s.branch} ${t}`)).join('; ') || 'none'}.
- **Must run but not reached by coverage**: ${out.flatMap((s) => s.checks.mustRunNotReached.map((t) => `${s.branch} ${t}`)).join('; ') || 'none'}.
- **Reach differs between coverage repeats**: ${out.flatMap((s) => s.checks.reachUnstable.map((t) => `${s.branch} ${t}`)).join('; ') || 'none'}.
`;
fs.mkdirSync(path.join(MODULE, 'results'), { recursive: true });
fs.writeFileSync(path.join(MODULE, 'results', 'ground-truth.md'), md);
console.log(`\n${md}`);
