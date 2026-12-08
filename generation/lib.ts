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

export const DEFAULT_CASES_FILE = path.join(GEN_DIR, 'manual-cases.xlsx');

/** CLI shared by gen / gen:run / gen:repair / gen:evaluate: [--file path] [--force] [ID ...] */
export function parseArgs(argv = process.argv.slice(2)) {
  let file = DEFAULT_CASES_FILE;
  let force = false;
  const ids: string[] = [];
  const flags: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--file' || a === '-f') {
      if (!argv[i + 1]) fail('--file needs a path');
      file = path.resolve(argv[++i]);
    } else if (a.startsWith('--file=')) file = path.resolve(a.slice('--file='.length));
    else if (a === '--force') force = true;
    else if (a.startsWith('-')) flags.push(a);
    else ids.push(a);
  }
  return { file, force, ids, flags };
}

export function fail(msg: string): never {
  console.error(`✖ ${msg}`);
  process.exit(1);
}

/** Case ID -> file name stem. IDs come from a spreadsheet, so keep them path-safe. */
export const fileId = (id: string) => id.replace(/[^A-Za-z0-9._-]+/g, '_');

/** Header aliases, compared after normalize(). Turkish or English, any case. */
const HEADERS: Record<keyof ManualCase, string[]> = {
  id: ['id', 'testid', 'no', 'testno', 'testcaseid', 'caseid'],
  title: ['title', 'baslik', 'testcase', 'testcasetitle'],
  preconditions: ['preconditions', 'precondition', 'onkosul', 'onkosullar'],
  steps: ['steps', 'adimlar', 'teststeps', 'testadimlari'],
  expected: ['expectedresult', 'expectedresults', 'expected', 'beklenensonuc', 'beklenensonuclar'],
};
const REQUIRED: (keyof ManualCase)[] = ['id', 'steps'];
const LABEL: Record<keyof ManualCase, string> = {
  id: 'ID',
  title: 'Title',
  preconditions: 'Preconditions',
  steps: 'Steps',
  expected: 'Expected result',
};

/** "Ön Koşul" -> "onkosul", "Test ID" -> "testid". Handles İ/ı before lowercasing so "ID" doesn't become "ıd". */
export const normalizeHeader = (h: string) =>
  h
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');

const cellText = (v: ExcelJS.CellValue): string => {
  if (v == null) return '';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'object') {
    if ('richText' in v)
      return v.richText
        .map((t) => t.text)
        .join('')
        .trim();
    if ('text' in v) return cellText(v.text as ExcelJS.CellValue); // hyperlink
    if ('result' in v) return cellText(v.result as ExcelJS.CellValue); // formula
    if ('error' in v) return '';
  }
  return String(v).trim();
};

/** RFC 4180-ish CSV: quoted fields, "" escapes, newlines inside quotes. Delimiter ; or , (Excel in tr-TR saves with ;). */
export function parseCsv(text: string): string[][] {
  text = text.replace(/^\uFEFF/, '');
  const firstLine = text.split(/\r?\n/, 1)[0];
  const delim = (firstLine.match(/;/g) ?? []).length > (firstLine.match(/,/g) ?? []).length ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') ((cell += '"'), i++);
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === '') quoted = true;
    else if (ch === delim) (row.push(cell), (cell = ''));
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      (row.push(cell), rows.push(row), (row = []), (cell = ''));
    } else cell += ch;
  }
  if (cell !== '' || row.length) (row.push(cell), rows.push(row));
  return rows.map((r) => r.map((c) => c.trim()));
}

async function readTable(file: string): Promise<string[][]> {
  if (!fs.existsSync(file)) fail(`Spreadsheet not found: ${path.relative(process.cwd(), file)}`);
  const ext = path.extname(file).toLowerCase();
  if (ext === '.csv') return parseCsv(fs.readFileSync(file, 'utf8'));
  if (ext !== '.xlsx') fail(`Unsupported file type "${ext}". Use .xlsx or .csv`);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const ws = wb.worksheets[0];
  if (!ws) fail(`${file} has no worksheets`);
  const rows: string[][] = [];
  for (let n = 1; n <= ws.rowCount; n++) {
    const r = ws.getRow(n);
    const cells: string[] = [];
    for (let c = 1; c <= Math.max(r.cellCount, ws.columnCount); c++) cells.push(cellText(r.getCell(c).value));
    rows.push(cells);
  }
  return rows;
}

/**
 * Reads the manual test cases from an .xlsx (first sheet) or .csv. Row 1 is the header;
 * columns are matched by name (see HEADERS), not position. Empty rows are skipped,
 * duplicate IDs keep the first row and print a warning.
 */
export async function readCases(file = DEFAULT_CASES_FILE): Promise<ManualCase[]> {
  const rel = path.relative(process.cwd(), file);
  const [header = [], ...body] = await readTable(file);
  const norm = header.map(normalizeHeader);
  const cols = {} as Record<keyof ManualCase, number>;
  for (const key of Object.keys(HEADERS) as (keyof ManualCase)[]) cols[key] = norm.findIndex((h) => HEADERS[key].includes(h));
  const missing = REQUIRED.filter((k) => cols[k] < 0);
  if (missing.length) {
    const found =
      header
        .filter(Boolean)
        .map((h) => `"${h}"`)
        .join(', ') || '(none)';
    fail(
      `${rel}: required column(s) not found: ${missing.map((k) => LABEL[k]).join(', ')}\n` +
        `  Headers found in row 1: ${found}\n` +
        `  Accepted: ID / Test ID / No, Title / Başlık, Preconditions / Ön koşul, Steps / Adımlar, Expected result / Beklenen sonuç`,
    );
  }
  const absent = (Object.keys(cols) as (keyof ManualCase)[]).filter((k) => cols[k] < 0);
  if (absent.length) console.warn(`⚠ ${rel}: no column for ${absent.map((k) => LABEL[k]).join(', ')}; sent to the model as (empty)`);

  const cases: ManualCase[] = [];
  const firstRow = new Map<string, number>();
  body.forEach((cells, i) => {
    const rowNo = i + 2;
    const get = (k: keyof ManualCase) => (cols[k] < 0 ? '' : (cells[cols[k]] ?? '').trim());
    const c: ManualCase = {
      id: get('id'),
      title: get('title'),
      preconditions: get('preconditions'),
      steps: get('steps'),
      expected: get('expected'),
    };
    if (!Object.values(c).some(Boolean)) return; // empty row
    if (!c.id) return console.warn(`⚠ ${rel} row ${rowNo}: no ID, skipped ("${(c.title || c.steps).slice(0, 50)}")`);
    if (firstRow.has(c.id))
      return console.warn(`⚠ ${rel} row ${rowNo}: duplicate ID ${c.id} (first seen in row ${firstRow.get(c.id)}), skipped`);
    if (!c.steps) console.warn(`⚠ ${rel} row ${rowNo}: ${c.id} has no steps`);
    firstRow.set(c.id, rowNo);
    cases.push(c);
  });
  const byFile = new Map<string, string>();
  for (const c of cases) {
    const f = fileId(c.id);
    if (byFile.has(f)) fail(`${rel}: IDs "${byFile.get(f)}" and "${c.id}" map to the same file name ${f}.spec.ts`);
    byFile.set(f, c.id);
  }
  if (!cases.length) fail(`${rel}: no test cases found`);
  return cases;
}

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
