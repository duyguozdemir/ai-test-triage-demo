/**
 * Reads manual test cases from a spreadsheet or a test management export (.xlsx first sheet, or .csv).
 *
 * Columns:
 *  - without --map: header detection by name (ID / Test ID / No, Title / Başlık, Steps / Adımlar, ...)
 *  - with --map mapping.json: our fields -> the export's column names, e.g.
 *      { "id": "Issue key", "title": "Summary", "preconditions": "Precondition",
 *        "steps": "Action", "expected": "Expected Result", "stepNo": "Step #" }
 *    Values may be a string or a list of alternatives. Optional: "sheet" (xlsx sheet name),
 *    "layout": "auto" | "case" | "step".
 *
 * Layouts:
 *  - one-row-per-case: steps and expected result in one cell each (the Part 3 spreadsheet)
 *  - one-row-per-step: the same case ID on several rows (or blank ID on continuation rows), each
 *    row one step with its own expected result. Rows are grouped by ID, step order kept
 *    (by the stepNo column if mapped and numeric, otherwise row order).
 *  "auto" (default) picks one-row-per-step when an ID repeats or a row continues the previous case.
 *
 * Cells are cleaned: HTML tags and entities, empty lines, and numbered step prefixes
 * ("1.", "2)", "Step 3:", "Adım 4 -") which are then renumbered consistently.
 */
import fs from 'node:fs';
import path from 'node:path';
import ExcelJS from 'exceljs';
import type { ManualCase } from './lib';

export type Field = keyof ManualCase | 'stepNo';
export type Layout = 'one-row-per-case' | 'one-row-per-step';

export interface CaseMapping extends Partial<Record<Field, string | string[]>> {
  sheet?: string;
  layout?: 'auto' | 'case' | 'step';
}

export interface ReadResult {
  file: string;
  sheet?: string;
  cases: ManualCase[];
  layout: Layout;
  layoutReason: string;
  /** Which export column feeds each of our fields (null = not present) */
  columns: Record<Field, string | null>;
  columnSource: string;
  dataRows: number;
  warnings: string[];
}

function fail(msg: string): never {
  console.error(`✖ ${msg}`);
  process.exit(1);
}

const fileId = (id: string) => id.replace(/[^A-Za-z0-9._-]+/g, '_');

/** Header aliases, compared after normalizeHeader(). Turkish or English, any case. */
const HEADERS: Record<keyof ManualCase, string[]> = {
  id: ['id', 'testid', 'no', 'testno', 'testcaseid', 'caseid'],
  title: ['title', 'baslik', 'testcase', 'testcasetitle'],
  preconditions: ['preconditions', 'precondition', 'onkosul', 'onkosullar'],
  steps: ['steps', 'adimlar', 'teststeps', 'testadimlari'],
  expected: ['expectedresult', 'expectedresults', 'expected', 'beklenensonuc', 'beklenensonuclar'],
};
const FIELDS: Field[] = ['id', 'title', 'preconditions', 'steps', 'expected', 'stepNo'];
const REQUIRED: (keyof ManualCase)[] = ['id', 'steps'];
const LABEL: Record<Field, string> = {
  id: 'ID',
  title: 'Title',
  preconditions: 'Preconditions',
  steps: 'Steps',
  expected: 'Expected result',
  stepNo: 'Step number',
};

/** "Ön Koşul" -> "onkosul", "Test ID" -> "testid". Handles İ/ı before lowercasing so "ID" doesn't become "ıd". */
export const normalizeHeader = (h: string) =>
  h
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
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
  text = text.replace(/^﻿/, '');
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

async function readTable(file: string, sheet?: string): Promise<{ rows: string[][]; sheet?: string }> {
  if (!fs.existsSync(file)) fail(`Spreadsheet not found: ${path.relative(process.cwd(), file)}`);
  const ext = path.extname(file).toLowerCase();
  if (ext === '.csv') return { rows: parseCsv(fs.readFileSync(file, 'utf8')) };
  if (ext !== '.xlsx') fail(`Unsupported file type "${ext}". Use .xlsx or .csv`);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const ws = sheet ? wb.getWorksheet(sheet) : wb.worksheets[0];
  if (!ws) fail(sheet ? `${file} has no sheet "${sheet}" (sheets: ${wb.worksheets.map((w) => w.name).join(', ')})` : `${file} has no worksheets`);
  const rows: string[][] = [];
  for (let n = 1; n <= ws.rowCount; n++) {
    const r = ws.getRow(n);
    const cells: string[] = [];
    for (let c = 1; c <= Math.max(r.cellCount, ws.columnCount); c++) cells.push(cellText(r.getCell(c).value));
    rows.push(cells);
  }
  return { rows, sheet: ws.name };
}

// ------------------------------------------------------------------ cleaning

const ENTITIES: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };

/** HTML tags and entities -> plain text with line breaks. Text without HTML is returned unchanged. */
export function stripHtml(s: string): string {
  if (!/[<&]/.test(s)) return s;
  return s
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\s*\/\s*(p|div|li|tr|h\d|ol|ul)\s*>/gi, '\n')
    .replace(/<\s*(p|div|li|tr|ol|ul)(\s[^>]*)?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

/** "1. ", "2) ", "Step 3: ", "Adım 4 - ", "#5." -- but not "1.299 TL" or "3 ürün". */
const STEP_PREFIX = /^\s*(?:(?:step|adım|adim)\s*)?#?\d+\s*(?:[.):]|\s[-–])(?!\d)\s*/i;

/** Plain-text lines: HTML removed, whitespace tidied, empty lines dropped. */
export function cleanLines(s: string): string[] {
  return stripHtml(s)
    .replace(/\r/g, '')
    .replace(/ /g, ' ')
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean);
}

export function cleanCell(s: string): string {
  return cleanLines(s).join('\n');
}

export const stripStepPrefix = (l: string) => l.replace(STEP_PREFIX, '');

/** A steps cell: if every line is numbered, renumber "1. 2. 3." (unchanged when it already is). */
export function cleanSteps(s: string): string {
  const lines = cleanLines(s);
  if (lines.length && lines.every((l) => STEP_PREFIX.test(l))) return lines.map((l, i) => `${i + 1}. ${stripStepPrefix(l)}`).join('\n');
  return lines.join('\n');
}

// ------------------------------------------------------------------ mapping

export function loadMapping(file: string): CaseMapping {
  if (!fs.existsSync(file)) fail(`Mapping file not found: ${file}`);
  let m: CaseMapping;
  try {
    m = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    fail(`${file} is not valid JSON: ${(e as Error).message}`);
  }
  const unknown = Object.keys(m).filter((k) => !k.startsWith('_') && ![...FIELDS, 'sheet', 'layout'].includes(k));
  if (unknown.length) fail(`${file}: unknown key(s) ${unknown.join(', ')}. Allowed: ${[...FIELDS, 'sheet', 'layout'].join(', ')}`);
  if (m.layout && !['auto', 'case', 'step'].includes(m.layout)) fail(`${file}: "layout" must be auto, case or step`);
  return m;
}

function resolveColumns(header: string[], mapping: CaseMapping | undefined, rel: string, mapFile?: string) {
  const norm = header.map(normalizeHeader);
  const cols = {} as Record<Field, number>;
  for (const f of FIELDS) {
    const wanted = mapping?.[f];
    if (mapping && wanted !== undefined) {
      const names = Array.isArray(wanted) ? wanted : [wanted];
      cols[f] = header.findIndex((h, i) => names.some((n) => h.trim() === n.trim() || norm[i] === normalizeHeader(n)));
      if (cols[f] < 0)
        fail(
          `${rel}: column for "${f}" not found. ${mapFile} says ${names.map((n) => `"${n}"`).join(' or ')}.\n` +
            `  Headers in row 1: ${header.filter(Boolean).map((h) => `"${h}"`).join(', ') || '(none)'}`,
        );
    } else if (f === 'stepNo') cols[f] = -1; // only via mapping: "Step" alone is ambiguous
    else cols[f] = mapping ? -1 : norm.findIndex((h) => HEADERS[f as keyof ManualCase].includes(h));
  }
  const missing = REQUIRED.filter((k) => cols[k] < 0);
  if (missing.length) {
    const found = header.filter(Boolean).map((h) => `"${h}"`).join(', ') || '(none)';
    fail(
      `${rel}: required column(s) not found: ${missing.map((k) => LABEL[k]).join(', ')}\n` +
        `  Headers found in row 1: ${found}\n` +
        (mapping
          ? `  Add them to ${mapFile}.`
          : `  Accepted: ID / Test ID / No, Title / Başlık, Preconditions / Ön koşul, Steps / Adımlar, Expected result / Beklenen sonuç\n` +
            `  For a test management export, map its columns: --map mapping.json (see generation/samples/)`),
    );
  }
  return cols;
}

// ------------------------------------------------------------------ reading

interface Row {
  rowNo: number;
  id: string;
  title: string;
  preconditions: string;
  steps: string;
  expected: string;
  stepNo: string;
}

export async function readCasesDetailed(file: string, mapFile?: string): Promise<ReadResult> {
  const rel = path.relative(process.cwd(), file);
  const mapping = mapFile ? loadMapping(mapFile) : undefined;
  const { rows: table, sheet } = await readTable(file, mapping?.sheet);
  const [header = [], ...body] = table;
  const cols = resolveColumns(header, mapping, rel, mapFile && path.relative(process.cwd(), mapFile));
  const warnings: string[] = [];
  const warn = (m: string) => {
    warnings.push(m);
    console.warn(`⚠ ${m}`);
  };

  const absent = (['title', 'preconditions', 'expected'] as const).filter((k) => cols[k] < 0);
  if (absent.length) warn(`${rel}: no column for ${absent.map((k) => LABEL[k]).join(', ')}; sent to the model as (empty)`);

  const rows: Row[] = [];
  body.forEach((cells, i) => {
    const get = (f: Field) => (cols[f] < 0 ? '' : (cells[cols[f]] ?? '').trim());
    const r: Row = { rowNo: i + 2, id: get('id'), title: get('title'), preconditions: get('preconditions'), steps: get('steps'), expected: get('expected'), stepNo: get('stepNo') };
    if (![r.id, r.title, r.preconditions, cleanCell(r.steps), cleanCell(r.expected)].some(Boolean)) return; // empty row
    rows.push(r);
  });

  // Layout
  const counts = new Map<string, number>();
  for (const r of rows) if (r.id) counts.set(r.id, (counts.get(r.id) ?? 0) + 1);
  const repeated = [...counts].find(([, n]) => n > 1);
  const continuation = rows.findIndex((r, i) => !r.id && i > 0 && (r.steps || r.expected) && !r.title);
  let layout: Layout;
  let layoutReason: string;
  if (mapping?.layout === 'case') ((layout = 'one-row-per-case'), (layoutReason = 'set in the mapping'));
  else if (mapping?.layout === 'step') ((layout = 'one-row-per-step'), (layoutReason = 'set in the mapping'));
  else if (repeated) ((layout = 'one-row-per-step'), (layoutReason = `ID ${repeated[0]} is on ${repeated[1]} rows`));
  else if (continuation >= 0) ((layout = 'one-row-per-step'), (layoutReason = `row ${rows[continuation].rowNo} has no ID and continues the case above`));
  else ((layout = 'one-row-per-case'), (layoutReason = 'every ID is on one row'));

  const cases = layout === 'one-row-per-case' ? perCase(rows, rel, warn) : perStep(rows, rel, warn, cols.stepNo >= 0);

  const byFile = new Map<string, string>();
  for (const c of cases) {
    const f = fileId(c.id);
    if (byFile.has(f)) fail(`${rel}: IDs "${byFile.get(f)}" and "${c.id}" map to the same file name ${f}.spec.ts`);
    byFile.set(f, c.id);
  }
  if (!cases.length) fail(`${rel}: no test cases found`);

  const columns = Object.fromEntries(FIELDS.map((f) => [f, cols[f] >= 0 ? header[cols[f]] : null])) as Record<Field, string | null>;
  return {
    file: rel,
    sheet,
    cases,
    layout,
    layoutReason,
    columns,
    columnSource: mapping ? `mapping ${path.relative(process.cwd(), mapFile!)}` : 'header detection',
    dataRows: rows.length,
    warnings,
  };
}

function perCase(rows: Row[], rel: string, warn: (m: string) => void): ManualCase[] {
  const cases: ManualCase[] = [];
  const firstRow = new Map<string, number>();
  for (const r of rows) {
    const c: ManualCase = {
      id: r.id,
      title: cleanCell(r.title),
      preconditions: cleanCell(r.preconditions),
      steps: cleanSteps(r.steps),
      expected: cleanCell(r.expected),
    };
    if (!c.id) {
      warn(`${rel} row ${r.rowNo}: no ID, skipped ("${(c.title || c.steps).slice(0, 50)}")`);
      continue;
    }
    if (firstRow.has(c.id)) {
      warn(`${rel} row ${r.rowNo}: duplicate ID ${c.id} (first seen in row ${firstRow.get(c.id)}), skipped`);
      continue;
    }
    if (!c.steps) warn(`${rel} row ${r.rowNo}: ${c.id} has no steps`);
    firstRow.set(c.id, r.rowNo);
    cases.push(c);
  }
  return cases;
}

function perStep(rows: Row[], rel: string, warn: (m: string) => void, hasStepNo: boolean): ManualCase[] {
  interface Acc {
    id: string;
    title: string;
    preconditions: string;
    steps: { no: number | null; step: string; expected: string; rowNo: number }[];
  }
  const byId = new Map<string, Acc>();
  let current: Acc | undefined;
  for (const r of rows) {
    let acc: Acc | undefined;
    if (r.id) {
      acc = byId.get(r.id);
      if (!acc) byId.set(r.id, (acc = { id: r.id, title: '', preconditions: '', steps: [] }));
    } else if (current && !r.title) acc = current; // continuation row: ID only on the first row of a case
    else {
      warn(`${rel} row ${r.rowNo}: no ID, skipped ("${(r.title || r.steps).slice(0, 50)}")`);
      continue;
    }
    current = acc;
    for (const k of ['title', 'preconditions'] as const) {
      const v = cleanCell(r[k]);
      if (!v) continue;
      if (!acc[k]) acc[k] = v;
      else if (acc[k] !== v) warn(`${rel} row ${r.rowNo}: ${acc.id} has a different ${k} than its first row; the first one is kept`);
    }
    // One step per row; several lines in a cell (e.g. <br>) become "a; b"
    const step = cleanLines(r.steps).map(stripStepPrefix).join('; ');
    const expected = cleanLines(r.expected).map(stripStepPrefix).join('; ');
    if (!step && !expected) continue; // case header row without a step (Xray, Azure)
    const no = /^\d+$/.test(r.stepNo.trim()) ? Number(r.stepNo.trim()) : null;
    acc.steps.push({ no, step, expected, rowNo: r.rowNo });
  }

  return [...byId.values()].map((a) => {
    let steps = a.steps;
    if (hasStepNo && steps.every((s) => s.no !== null)) {
      steps = [...steps].sort((x, y) => x.no! - y.no!);
      const nos = steps.map((s) => s.no);
      if (new Set(nos).size !== nos.length) warn(`${rel}: ${a.id} has repeated step numbers (${nos.join(', ')})`);
    } else if (hasStepNo && steps.some((s) => s.no === null)) warn(`${rel}: ${a.id} has rows without a numeric step number; row order is used`);
    if (!steps.length) warn(`${rel}: ${a.id} has no steps`);
    return {
      id: a.id,
      title: a.title,
      preconditions: a.preconditions,
      steps: steps.map((s, i) => `${i + 1}. ${s.step || '(no action)'}`).join('\n'),
      // Each expected result stays tied to its step
      expected: steps
        .map((s, i) => (s.expected ? `After step ${i + 1}: ${s.expected}` : ''))
        .filter(Boolean)
        .join('\n'),
    };
  });
}
