/** Shared helpers for the generation module (Part 3). */
import fs from 'node:fs';
import path from 'node:path';
import { readCasesDetailed } from './cases';

export const GEN_DIR = path.dirname(new URL(import.meta.url).pathname);
export const RESULTS_DIR = path.join(GEN_DIR, 'results');
export const MAX_TOKENS = 4000;

/** Model name as the shared client resolves it, for reporting. */
export { modelName } from '../shared/llm';

export interface ManualCase {
  id: string;
  title: string;
  preconditions: string;
  steps: string;
  expected: string;
}

export interface Expectation {
  quality: 'good' | 'vague' | 'incomplete';
  catchesProblemUserBug: boolean;
  note: string;
}

export const DEFAULT_CASES_FILE = path.join(GEN_DIR, 'manual-cases.xlsx');

/** CLI shared by gen / gen:run / gen:repair / gen:evaluate / gen:inspect: [--file path] [--map mapping.json] [--force] [ID ...] */
export function parseArgs(argv = process.argv.slice(2)) {
  let file = DEFAULT_CASES_FILE;
  let map: string | undefined;
  let force = false;
  const ids: string[] = [];
  const flags: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--file' || a === '-f') {
      if (!argv[i + 1]) fail('--file needs a path');
      file = path.resolve(argv[++i]);
    } else if (a.startsWith('--file=')) file = path.resolve(a.slice('--file='.length));
    else if (a === '--map') {
      if (!argv[i + 1]) fail('--map needs a path to a mapping.json');
      map = path.resolve(argv[++i]);
    } else if (a.startsWith('--map=')) map = path.resolve(a.slice('--map='.length));
    else if (a === '--force') force = true;
    else if (a.startsWith('-')) flags.push(a);
    else ids.push(a);
  }
  return { file, map, force, ids, flags };
}

export function fail(msg: string): never {
  console.error(`✖ ${msg}`);
  process.exit(1);
}

/** Case ID -> file name stem. IDs come from a spreadsheet, so keep them path-safe. */
export const fileId = (id: string) => id.replace(/[^A-Za-z0-9._-]+/g, '_');

/**
 * Reads the manual test cases. Columns by header name, or by --map mapping.json for test
 * management exports; one-row-per-case or one-row-per-step layout. See cases.ts.
 */
export async function readCases(file = DEFAULT_CASES_FILE, mapFile?: string): Promise<ManualCase[]> {
  return (await readCasesDetailed(file, mapFile)).cases;
}

export { normalizeHeader, parseCsv } from './cases';

/** Positional ID arguments must exist in the spreadsheet. */
export function selectCases(cases: ManualCase[], ids: string[]): ManualCase[] {
  if (!ids.length) return cases;
  const unknown = ids.filter((id) => !cases.some((c) => c.id === id));
  if (unknown.length) fail(`Not in the spreadsheet: ${unknown.join(', ')}\n  IDs available: ${cases.map((c) => c.id).join(', ')}`);
  return cases.filter((c) => ids.includes(c.id));
}

export type Status = 'passed' | 'failed' | 'timedOut' | 'interrupted' | 'skipped' | 'missing';
export interface RunResult {
  status: Status;
  error?: string;
}
export const stripAnsi = (s: string) => s.replace(/\u001b\[[0-9;]*m/g, '');

/** fileId(case ID) -> outcome, read from a Playwright JSON report. Maps by file name (<fileId>.spec.ts). */
export function readRun(file: string): Map<string, RunResult> {
  const out = new Map<string, RunResult>();
  if (!fs.existsSync(file)) return out;
  const report = JSON.parse(fs.readFileSync(file, 'utf8'));
  const idOf = (f: string) => path.basename(f).replace(/\.spec\.ts$/, ''); // = fileId(case ID)
  // File-level errors (syntax error, bad import): no tests are reported for that file
  for (const e of report.errors ?? []) {
    const f = e.location?.file;
    if (f) out.set(idOf(f), { status: 'failed', error: stripAnsi(e.message ?? '') });
  }
  const walk = (suite: any) => {
    for (const spec of suite.specs ?? []) {
      const id = idOf(spec.file);
      for (const t of spec.tests ?? []) {
        const r = t.results?.at(-1);
        const status: Status = r?.status ?? 'skipped';
        const prev = out.get(id);
        // A file with several tests passes only if all of them pass
        if (!prev || prev.status === 'passed') {
          out.set(id, { status, error: status === 'passed' ? undefined : stripAnsi(r?.error?.message ?? r?.errors?.[0]?.message ?? '') });
        }
      }
    }
    (suite.suites ?? []).forEach(walk);
  };
  (report.suites ?? []).forEach(walk);
  return out;
}

export const EXPECTATIONS_FILE = path.join(GEN_DIR, 'expected-generation.json');

/** Optional ground truth. Missing file = nothing is scored. Never sent to the model. */
export function readExpectations(): Record<string, Expectation> {
  if (!fs.existsSync(EXPECTATIONS_FILE)) return {};
  return JSON.parse(fs.readFileSync(EXPECTATIONS_FILE, 'utf8'));
}

/** Prints which spreadsheet IDs are scored and which expected-generation.json entries have no case. */
export function reportCoverage(cases: ManualCase[], exp: Record<string, Expectation>) {
  const inSheet = cases.map((c) => c.id);
  const notInJson = inSheet.filter((id) => !exp[id]);
  const notInSheet = Object.keys(exp).filter((id) => !inSheet.includes(id));
  console.log(
    `${inSheet.length} case(s) in the spreadsheet, ${inSheet.length - notInJson.length} with an entry in expected-generation.json`,
  );
  if (notInJson.length) console.log(`  In the spreadsheet, not in expected-generation.json (not scored): ${notInJson.join(', ')}`);
  if (notInSheet.length) console.log(`  In expected-generation.json, not in the spreadsheet (ignored): ${notInSheet.join(', ')}`);
}

/** The contract the model gets. Deliberately no HTML and no selector list. */
export const SYSTEM_PROMPT = `You are a senior QA automation engineer. You convert a manual test case into ONE Playwright test file in TypeScript.

Contract:
- Start with: import { test, expect } from '@playwright/test';
- Username: process.env.SAUCE_USER ?? 'standard_user', password: 'secret_sauce'.
- Base URL: https://www.saucedemo.com (use the full URL in page.goto).
- Exactly one test. Its name starts with the case ID, e.g. test('TC-01 ...', async ({ page }) => { ... }).
- Write assertions that actually verify the expected result. Do not use waitForTimeout or any sleep.
- If the expected result is empty, assume a reasonable expectation and put a "// ASSUMPTION: ..." comment directly above the line(s) that check it.
- Make the preconditions true inside the test (e.g. log in, add products) instead of assuming them.

Reply with a single \`\`\`ts code block containing the whole file, and nothing else.`;

export function caseToPrompt(c: ManualCase): string {
  return [
    `ID: ${c.id}`,
    `Title: ${c.title}`,
    `Preconditions: ${c.preconditions || '(empty)'}`,
    `Steps:\n${c.steps || '(empty)'}`,
    // One-row-per-step exports give one expected result per step: keep them on their own lines
    `Expected result:${c.expected.includes('\n') ? '\n' : ' '}${c.expected || '(empty)'}`,
  ].join('\n');
}

/** Pulls the ```ts block out of a model response. */
export function extractTs(text: string): string | null {
  const m = text.match(/```(?:ts|typescript)\s*\n([\s\S]*?)```/i) ?? text.match(/```\s*\n([\s\S]*?)```/);
  return m ? m[1].trimEnd() + '\n' : null;
}

export function writeJson(file: string, data: unknown) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}

/** Runs fn over items with a small concurrency limit, keeping order. */
export async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}
