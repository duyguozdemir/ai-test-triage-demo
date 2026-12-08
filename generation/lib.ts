/** Shared helpers for the generation module (Part 3). */
import fs from 'node:fs';
import path from 'node:path';
import ExcelJS from 'exceljs';

export const GEN_DIR = path.dirname(new URL(import.meta.url).pathname);
export const RESULTS_DIR = path.join(GEN_DIR, 'results');
export const MAX_TOKENS = 4000;

/** Same defaults as healing/llm.ts, for reporting only. */
export const modelName = () =>
  process.env.LLM_MODEL ?? (process.env.ANTHROPIC_API_KEY && process.env.LLM_PROVIDER !== 'openai' ? 'claude-sonnet-5-5' : 'gpt-4o-mini');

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

const cellText = (v: ExcelJS.CellValue): string => {
  if (v == null) return '';
  if (typeof v === 'object' && 'richText' in v) return v.richText.map((t) => t.text).join('');
  return String(v).trim();
};

/** Reads generation/manual-cases.xlsx by header name, not column position. */
export async function readCases(file = path.join(GEN_DIR, 'manual-cases.xlsx')): Promise<ManualCase[]> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const ws = wb.worksheets[0];
  const header = (ws.getRow(1).values as ExcelJS.CellValue[]).map(cellText);
  const col = (name: string) => {
    const i = header.indexOf(name);
    if (i < 0) throw new Error(`Column "${name}" not found in ${file}`);
    return i;
  };
  const cols = {
    id: col('ID'),
    title: col('Title'),
    preconditions: col('Preconditions'),
    steps: col('Steps'),
    expected: col('Expected result'),
  };
  const cases: ManualCase[] = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const get = (i: number) => cellText(row.getCell(i).value);
    if (!get(cols.id)) return;
    cases.push({
      id: get(cols.id),
      title: get(cols.title),
      preconditions: get(cols.preconditions),
      steps: get(cols.steps),
      expected: get(cols.expected),
    });
  });
  return cases;
}

export type Status = 'passed' | 'failed' | 'timedOut' | 'interrupted' | 'skipped' | 'missing';
export interface RunResult {
  status: Status;
  error?: string;
}
export const stripAnsi = (s: string) => s.replace(/\u001b\[[0-9;]*m/g, '');

/** Case ID -> outcome, read from a Playwright JSON report. Maps by file name (<ID>.spec.ts). */
export function readRun(file: string): Map<string, RunResult> {
  const out = new Map<string, RunResult>();
  if (!fs.existsSync(file)) return out;
  const report = JSON.parse(fs.readFileSync(file, 'utf8'));
  const idOf = (f: string) => path.basename(f).replace(/\.spec\.ts$/, '');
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

export function readExpectations(): Record<string, Expectation> {
  return JSON.parse(fs.readFileSync(path.join(GEN_DIR, 'expected-generation.json'), 'utf8'));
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
    `Expected result: ${c.expected || '(empty)'}`,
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
