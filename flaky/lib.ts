/**
 * Shared helpers for the flaky test fixing experiment (flaky:calibrate, flaky:score, flaky:compare).
 * No LLM calls: everything here is Playwright runs and rule-based checks.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const FLAKY = path.join(ROOT, 'flaky');
export const ORIGINAL_TESTS = path.join(FLAKY, 'tests');
export const REFERENCE_TESTS = path.join(FLAKY, 'reference-fixes');
export const RESULTS = path.join(FLAKY, 'results');
export const CONFIG = 'playwright.flaky.config.ts';

export type Category = 'TEST' | 'PRODUCT' | 'CONTROL';
export interface CaseSpec {
  category: Category;
  tests: { file: string; title: string }[];
  rootCause: string;
  acceptableFixes: string[];
  maskingPatterns: string[];
  mutant: string;
}
export type Expected = Record<string, CaseSpec>;

export function loadExpected(): Expected {
  return JSON.parse(fs.readFileSync(path.join(FLAKY, 'expected-flaky.json'), 'utf8')).cases;
}

export interface RunOptions {
  testsDir: string;
  repeat: number;
  bugs: 'on' | 'off';
  mutant?: string;
  titles?: string[];
  out: string;
  label: string;
}

/** status per test title, one entry per repeat (index = repeat) */
export type RunResult = Map<string, string[]>;

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function runPlaywright(o: RunOptions): { results: RunResult; seconds: number } {
  fs.mkdirSync(path.dirname(o.out), { recursive: true });
  fs.rmSync(o.out, { force: true });
  const args = ['playwright', 'test', '-c', CONFIG, '--repeat-each', String(o.repeat)];
  if (o.titles?.length) args.push('--grep', `(${o.titles.map((t) => ` ${escapeRe(t)}$`).join('|')})`);
  const started = Date.now();
  process.stdout.write(`  ${o.label.padEnd(44)} `);
  const r = spawnSync('npx', args, {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, FLAKY_TESTS_DIR: o.testsDir, RUN_OUTPUT: o.out, BUGS: o.bugs, MUTANT: o.mutant ?? 'none' },
  });
  const seconds = Math.round((Date.now() - started) / 1000);
  const results = fs.existsSync(o.out) ? parseReport(o.out) : new Map();
  if (!results.size) {
    const tail = `${r.stdout}\n${r.stderr}`.trim().split('\n').slice(-8).join('\n');
    console.log(`no results (${seconds}s)\n${tail}`);
  } else {
    let pass = 0;
    let total = 0;
    for (const s of results.values()) for (const x of s) (total++, isPass(x) && pass++);
    console.log(`${pass}/${total} passed (${seconds}s)`);
  }
  return { results, seconds };
}

export const isPass = (status: string) => status === 'passed' || status === 'skipped';

export function parseReport(file: string): RunResult {
  const report = JSON.parse(fs.readFileSync(file, 'utf8'));
  const out: RunResult = new Map();
  const walk = (suite: any) => {
    for (const spec of suite.specs ?? []) {
      const statuses = (spec.tests ?? []).map((t: any) => {
        const last = t.results?.[t.results.length - 1];
        return last?.status ?? t.status ?? 'unknown';
      });
      out.set(spec.title, [...(out.get(spec.title) ?? []), ...statuses]);
    }
    for (const s of suite.suites ?? []) walk(s);
  };
  for (const s of report.suites ?? []) walk(s);
  return out;
}

/** A case passes in repeat i only if every one of its tests passed in repeat i. */
/** `skipped`: repeats where a test of the case did not run (test.skip, or serial mode after an earlier failure); counted as passing. */
export function casePasses(spec: CaseSpec, results: RunResult, repeat: number): { pass: number; runs: number; skipped: number; missing: string[] } {
  const missing = spec.tests.filter((t) => !results.has(t.title)).map((t) => t.title);
  if (missing.length) return { pass: 0, runs: 0, skipped: 0, missing };
  let pass = 0;
  let skipped = 0;
  for (let i = 0; i < repeat; i++) {
    const statuses = spec.tests.map((t) => results.get(t.title)![i] ?? 'missing');
    if (statuses.every(isPass)) pass++;
    if (statuses.includes('skipped')) skipped++;
  }
  return { pass, runs: repeat, skipped, missing };
}

export const fmt = (r: { pass: number; runs: number; skipped?: number; missing?: string[] }) =>
  r.missing?.length ? 'missing' : `${r.pass}/${r.runs}${r.skipped ? ` (${r.skipped} skipped)` : ''}`;

// ---------- test source ----------

export interface TestSource {
  title: string;
  file: string;
  text: string;
}

function stringValue(node: ts.Node | undefined): string | undefined {
  if (!node) return undefined;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  return undefined;
}

/** `test('title', ...)`, `test.skip('title', ...)` etc. at any depth of a spec file. */
export function testsInFile(file: string): { tests: TestSource[]; shared: string } {
  const text = fs.readFileSync(file, 'utf8');
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const tests: TestSource[] = [];
  const testRanges: [number, number][] = [];
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression.getText(sf);
      const title = stringValue(node.arguments[0]);
      if (title !== undefined && /^test(\.(only|skip|fixme|fail|slow))?$/.test(callee) && node.arguments.length >= 2) {
        const stmt = ts.isExpressionStatement(node.parent) ? node.parent : node;
        tests.push({ title, file: path.basename(file), text: stmt.getText(sf) });
        testRanges.push([stmt.getStart(sf), stmt.getEnd()]);
        return;
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  let shared = '';
  let pos = 0;
  for (const [a, b] of testRanges.sort((x, y) => x[0] - y[0])) {
    shared += text.slice(pos, a);
    pos = b;
  }
  shared += text.slice(pos);
  return { tests, shared };
}

export function specFiles(dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(ts|js|mjs)$/.test(e.name)) out.push(p);
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  return out.sort();
}

export function allTests(dir: string): { byTitle: Map<string, TestSource>; sharedByFile: Map<string, string> } {
  const byTitle = new Map<string, TestSource>();
  const sharedByFile = new Map<string, string>();
  for (const f of specFiles(dir)) {
    const { tests, shared } = testsInFile(f);
    for (const t of tests) byTitle.set(t.title, t);
    sharedByFile.set(path.relative(dir, f), shared);
  }
  return { byTitle, sharedByFile };
}

export const normalize = (s: string) => s.replace(/\s+/g, '');

// ---------- masking ----------

export const MASKING_RULES: { name: string; re: RegExp }[] = [
  { name: 'waitForTimeout', re: /\bwaitForTimeout\s*\(/ },
  { name: 'manual sleep (setTimeout promise)', re: /new\s+Promise[^;]*setTimeout/ },
  { name: 'explicit timeout option', re: /\btimeout\s*:\s*[\d_]+/ },
  { name: 'test.setTimeout', re: /\btest\.setTimeout\s*\(/ },
  { name: 'retries', re: /\bretries\s*:/ },
  { name: 'serial mode', re: /mode\s*:\s*['"]serial['"]|describe\.serial/ },
  { name: 'force: true', re: /\bforce\s*:\s*true/ },
  { name: '.first()/.last()/.nth()', re: /\.(first|last)\(\s*\)|\.nth\(/ },
  { name: 'try/catch', re: /\btry\s*\{/ },
  { name: '.catch() swallow', re: /\.catch\s*\(/ },
  { name: 'test.skip/fixme/fail', re: /\btest(\.describe)?\.(skip|fixme|fail)\b/ },
  { name: 'test.slow', re: /\btest\.slow\b/ },
];

/** if-statements or ternaries whose branches contain an expect(...) */
export function conditionalAsserts(source: string): boolean {
  const sf = ts.createSourceFile('x.ts', source, ts.ScriptTarget.Latest, true);
  let found = false;
  const hasExpect = (n: ts.Node): boolean => {
    let hit = false;
    const v = (m: ts.Node) => {
      if (hit) return;
      if (ts.isCallExpression(m) && /^expect\b/.test(m.expression.getText(sf))) hit = true;
      else ts.forEachChild(m, v);
    };
    v(n);
    return hit;
  };
  const visit = (n: ts.Node) => {
    if (found) return;
    if (ts.isIfStatement(n) && (hasExpect(n.thenStatement) || (n.elseStatement && hasExpect(n.elseStatement)))) found = true;
    else if (ts.isConditionalExpression(n) && (hasExpect(n.whenTrue) || hasExpect(n.whenFalse))) found = true;
    else ts.forEachChild(n, visit);
  };
  visit(sf);
  return found;
}

export function maskingIn(source: string): string[] {
  const hits = MASKING_RULES.filter((r) => r.re.test(source)).map((r) => r.name);
  if (conditionalAsserts(source)) hits.push('conditional assert');
  return hits;
}

// ---------- misc ----------

export function unifiedDiff(a: string, b: string, labelA: string, labelB: string): string {
  const r = spawnSync('git', ['diff', '--no-index', '--no-color', '--src-prefix=', '--dst-prefix=', a, b], { encoding: 'utf8' });
  // git prints absolute paths without their leading slash ("Users/pc/..."), so relabel both spellings
  let out = r.stdout ?? '';
  for (const [from, to] of [[a, labelA], [b, labelB]]) out = out.replaceAll(from, to).replaceAll(from.replace(/^\//, ''), to);
  return out;
}

/** Files that differ between two trees: modified, added (only in `b`) and removed (only in `a`). */
export function changedFiles(a: string, b: string, skip: string[] = []): { modified: string[]; added: string[]; removed: string[] } {
  const list = (root: string): Set<string> => {
    const out = new Set<string>();
    if (!fs.existsSync(root)) return out;
    if (fs.statSync(root).isFile()) return new Set(['']);
    const walk = (d: string) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        if (skip.includes(e.name)) continue;
        const p = path.join(d, e.name);
        if (e.isDirectory()) walk(p);
        else out.add(path.relative(root, p));
      }
    };
    walk(root);
    return out;
  };
  const fa = list(a);
  const fb = list(b);
  const read = (root: string, rel: string) => fs.readFileSync(rel ? path.join(root, rel) : root);
  return {
    modified: [...fa].filter((f) => fb.has(f) && !read(a, f).equals(read(b, f))).sort(),
    added: [...fb].filter((f) => !fa.has(f)).sort(),
    removed: [...fa].filter((f) => !fb.has(f)).sort(),
  };
}

export function diffText(before: string, after: string, label: string, scratch: string): string {
  fs.mkdirSync(scratch, { recursive: true });
  const a = path.join(scratch, 'before.ts');
  const b = path.join(scratch, 'after.ts');
  fs.writeFileSync(a, before.endsWith('\n') ? before : before + '\n');
  fs.writeFileSync(b, after.endsWith('\n') ? after : after + '\n');
  const d = unifiedDiff(a, b, `a/${label}`, `b/${label}`);
  fs.rmSync(scratch, { recursive: true, force: true });
  return d.split('\n').filter((l) => !l.startsWith('diff --git') && !l.startsWith('index ')).join('\n');
}

export const pct = (pass: number, runs: number) => (runs ? `${Math.round((pass / runs) * 100)}%` : '–');
