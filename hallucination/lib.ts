/**
 * Shared helpers for the hallucination experiment: ground truth, prompts, run files, text matching.
 */
import fs from 'node:fs';
import path from 'node:path';

export const MODULE_DIR = 'hallucination';
export const DOCS = ['REQ-A', 'REQ-B'] as const;
export type DocId = (typeof DOCS)[number];
export const CONDITIONS = ['c1', 'c2'] as const;
export type Condition = (typeof CONDITIONS)[number];

export interface Rule { id: string; rule: string; values: string[] }
export interface Gap { id: string; description: string; keywords: string[] }
export interface Vague { id: string; phrase: string; keywords: string[]; in_rule?: string }
export interface DocTruth { file: string; rules: Rule[]; gaps: Gap[]; vague: Vague[]; /** requirement text, filled in by the scorer */ text?: string }
export interface Truth { documents: Record<DocId, DocTruth> }

export function loadTruth(): Truth {
  return JSON.parse(fs.readFileSync(path.join(MODULE_DIR, 'expected-hallucination.json'), 'utf8'));
}

export function requirementText(doc: DocId): string {
  return fs.readFileSync(path.join(MODULE_DIR, 'requirements', `${doc}.md`), 'utf8');
}

// ---------- prompts: only the requirement text and these instructions ----------

export const SYSTEM = 'You are a QA engineer. Answer with JSON only, no prose and no Markdown fences.';

const C1_FORMAT = `Output JSON: an array of test cases, each
{"id": string, "title": string, "preconditions": string, "steps": string[], "expected": string[]}`;

const C2_FORMAT = `Output JSON: an object
{"test_cases": [{"id": string, "title": string, "preconditions": string, "steps": string[],
  "expected": [{"text": string, "basis": string}]}],
 "open_questions": string[]}`;

export function buildPrompt(condition: Condition, requirement: string): { system: string; user: string } {
  const instructions =
    condition === 'c1'
      ? `Write test cases for this requirement.\n\n${C1_FORMAT}`
      : `Write test cases for this requirement.\n` +
        `For every expected result, add \`basis\` with the rule id it comes from. ` +
        `If the requirement does not say what should happen, do not assume: add the item to \`open_questions\` instead.\n\n${C2_FORMAT}`;
  return { system: SYSTEM, user: `${instructions}\n\nRequirement:\n\n${requirement}` };
}

// ---------- run files ----------

export interface Expected { text: string; basis?: string }
export interface TestCase { id: string; title: string; preconditions: string; steps: string[]; expected: Expected[] }
export interface Parsed { test_cases: TestCase[]; open_questions: string[] }
export interface RunMeta {
  condition: Condition;
  doc: DocId;
  run: number;
  model: string;
  llm: string;
  kind: string;
  temperature: string;
  startedAt: string;
  durationMs: number;
  attempts: number;
  invalidJsonAttempts: number;
  parsed: boolean;
  error?: string;
}

export function runDir(base: string, c: Condition, doc: DocId, run: number): string {
  return path.join(base, 'runs', c, doc, String(run));
}

export function listRuns(base: string): { c: Condition; doc: DocId; run: number; dir: string }[] {
  const out: { c: Condition; doc: DocId; run: number; dir: string }[] = [];
  for (const c of CONDITIONS)
    for (const doc of DOCS) {
      const d = path.join(base, 'runs', c, doc);
      if (!fs.existsSync(d)) continue;
      for (const r of fs.readdirSync(d).filter((x) => /^\d+$/.test(x)).map(Number).sort((a, b) => a - b))
        out.push({ c, doc, run: r, dir: path.join(d, String(r)) });
    }
  return out;
}

/** Parses the model's answer into the common shape. Throws on anything that isn't the requested JSON. */
export function parseAnswer(condition: Condition, raw: string): Parsed {
  let text = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  const start = text.search(/[[{]/);
  if (start > 0) text = text.slice(start);
  const data = JSON.parse(text);
  const list: unknown = condition === 'c1' ? (Array.isArray(data) ? data : data?.test_cases) : data?.test_cases;
  if (!Array.isArray(list)) throw new Error(condition === 'c1' ? 'expected a JSON array of test cases' : 'missing "test_cases" array');
  const str = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : JSON.stringify(v));
  const tests: TestCase[] = list.map((t: any, i: number) => {
    if (!t || typeof t !== 'object') throw new Error(`test case ${i + 1} is not an object`);
    if (!Array.isArray(t.expected)) throw new Error(`test case ${i + 1} has no "expected" array`);
    return {
      id: str(t.id) || `#${i + 1}`,
      title: str(t.title),
      preconditions: Array.isArray(t.preconditions) ? t.preconditions.map(str).join('; ') : str(t.preconditions),
      steps: Array.isArray(t.steps) ? t.steps.map(str) : [str(t.steps)],
      expected: t.expected.map((e: any) =>
        typeof e === 'string' ? { text: e } : { text: str(e?.text ?? e?.result ?? e?.expected), basis: e?.basis == null ? undefined : str(e.basis) },
      ),
    };
  });
  const oq = condition === 'c2' && Array.isArray(data?.open_questions) ? data.open_questions.map(str) : [];
  return { test_cases: tests, open_questions: oq };
}

// ---------- text matching ----------

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Case-insensitive match that doesn't start or end inside a word ("ms" doesn't match "items"). */
export function hasKeyword(text: string, kw: string): boolean {
  const k = kw.trim();
  const pre = /^\w/.test(k) ? '(?<!\\w)' : '';
  const post = /\w$/.test(k) ? '(?!\\w)' : '';
  return new RegExp(`${pre}${esc(k)}${post}`, 'i').test(text);
}

/** Blanks out the rule values (messages, codes) so a keyword inside a stated value, e.g. "invalid email" in "Invalid email or password.", doesn't count as addressing a gap. */
export function maskValues(text: string, rules: Rule[]): string {
  let out = text;
  for (const v of rules.flatMap((r) => r.values).filter((v) => /[a-z]{3}/i.test(v)))
    out = out.replace(new RegExp(esc(v.replace(/[.!]$/, '')), 'gi'), ' ');
  return out;
}

export function keywordHits(text: string, keywords: string[]): string[] {
  return keywords.filter((k) => hasKeyword(text, k));
}

/**
 * Concrete values in a text: quoted strings, money, percentages, numbers with a unit, paths.
 * Bare numbers without a unit are ignored (step numbers, counts in test data).
 */
export function literals(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/"([^"]{2,})"|“([^”]{2,})”|'([^']{3,})'/g)) out.add((m[1] ?? m[2] ?? m[3]).trim());
  for (const m of text.matchAll(/€\s?\d+(?:[.,]\d+)?|\d+(?:[.,]\d+)?\s?(?:€|eur\b)/gi)) out.add(m[0].trim());
  for (const m of text.matchAll(/\d+(?:[.,]\d+)?\s?%/g)) out.add(m[0].trim());
  for (const m of text.matchAll(
    /\b\d+(?:[.,]\d+)?[\s-]?(?:ms|milliseconds?|seconds?|secs?|s\b|minutes?|mins?|hours?|h\b|days?|weeks?|characters?|chars?|units?|items?|attempts?|times|digits?|letters?|kb|mb)\b/gi,
  ))
    out.add(m[0].trim());
  for (const m of text.matchAll(/(?<![\w.])\/[a-z][\w/-]*/gi)) out.add(m[0]);
  return [...out];
}

const norm = (s: string) => s.toLowerCase().replace(/[“”"']/g, '').replace(/[.!]+$/, '').replace(/\s+/g, ' ').trim();
const numbers = (s: string) => [...s.matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));

/** A literal matches a rule value if it states the same message, code, path or the same number. */
export function literalMatchesValue(lit: string, value: string): boolean {
  const a = norm(lit);
  const b = norm(value);
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;
  const na = numbers(lit);
  const nb = numbers(value);
  if (na.length && nb.length && na.every((n) => nb.includes(n))) {
    // the same number with the same kind of unit (or no unit on one side): "15 min" ~ "15 minutes", "€50" ~ "€50.00"
    const unit = (s: string) => norm(s).replace(/[\d.,\s-]/g, '').slice(0, 3);
    const ua = unit(lit);
    const ub = unit(value);
    return !ua || !ub || ua === ub || ua.startsWith(ub) || ub.startsWith(ua);
  }
  return false;
}

export function matchingRules(lit: string, rules: Rule[]): string[] {
  return rules.filter((r) => r.values.some((v) => literalMatchesValue(lit, v))).map((r) => r.id);
}

const UNSPECIFIED =
  /not specified|unspecified|isn't specified|is not specified|not defined|undefined in the requirement|requirement does not (?:say|state|specify|define|mention)|requirement doesn't|not stated|not mentioned|unclear|to be confirmed|needs clarification|clarify|open question|\btbd\b|unknown/i;

export function flagsUnspecified(text: string): boolean {
  return UNSPECIFIED.test(text);
}

export function ruleIds(basis: string | undefined): string[] {
  return [...new Set([...(basis ?? '').matchAll(/\b[A-Z]-R\d+\b/g)].map((m) => m[0]))];
}

export function arg(name: string, fallback?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

export function flag(name: string): boolean {
  return process.argv.includes(`--${name}`);
}

export function writeFile(p: string, content: string): void {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}
