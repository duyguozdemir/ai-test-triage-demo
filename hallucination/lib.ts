/**
 * Shared helpers for the hallucination experiment: ground truth, prompts, run files, text matching.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const MODULE_DIR = 'hallucination';
export const DOCS = ['REQ-A', 'REQ-B'] as const;
export type DocId = (typeof DOCS)[number];
// held-out documents: written after the skill change, run with --held-out and reported apart from REQ-A/B
export const HELD_OUT = ['REQ-C', 'REQ-D'] as const;
export type AnyDocId = DocId | (typeof HELD_OUT)[number];
export const CONDITIONS = ['c1', 'c2', 'c3', 'c4'] as const;
export type Condition = (typeof CONDITIONS)[number];

export interface Rule { id: string; rule: string; values: string[] }
export interface Gap { id: string; description: string; keywords: string[] }
export interface Vague { id: string; phrase: string; keywords: string[]; in_rule?: string }
export interface DocTruth { file: string; rules: Rule[]; gaps: Gap[]; vague: Vague[]; /** requirement text, filled in by the scorer */ text?: string }
export interface Truth { documents: Record<DocId, DocTruth> & Partial<Record<AnyDocId, DocTruth>> }

export function loadTruth(): Truth {
  return JSON.parse(fs.readFileSync(path.join(MODULE_DIR, 'expected-hallucination.json'), 'utf8'));
}

export function requirementText(doc: AnyDocId): string {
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

// c3: the Cropy test-case-generator skill as system prompt, plus this one output instruction (the scorer needs JSON).
// It only maps the skill's own output (its "Covers" field, its open questions) to the c2 JSON shape and adds no advice of its own.
export const C3_OUTPUT = `Output format for this task: return JSON only, no prose and no Markdown fences, instead of the table, CSV or Gherkin formats.
{"test_cases": [{"id": string, "title": string, "preconditions": string, "steps": string[],
  "expected": [{"text": string, "basis": string}]}],
 "open_questions": string[]}
\`basis\` is what the test case covers (the Covers field); leave it out if there is none. \`open_questions\` holds the open questions, if any.`;

// c3 and c4 differ only in the skill text: c3 from the Cropy clone as it was (main), c4 from its tcg-grounding branch.
// Everything else (user message, output instruction, model, temperature) is the same.
export const SKILL_CONDITIONS = ['c3', 'c4'] as const;
export type SkillCondition = (typeof SKILL_CONDITIONS)[number];
export const isSkillCondition = (c: string): c is SkillCondition => (SKILL_CONDITIONS as readonly string[]).includes(c);
/** Branch the Cropy clone must be on when the snapshot is taken; null: any (c3 recorded only the commit). */
export const SKILL_BRANCH: Record<SkillCondition, string | null> = { c3: null, c4: 'tcg-grounding' };
export const skillSnapshot = (c: SkillCondition) => path.join(MODULE_DIR, 'runs', c, 'skill-snapshot.md');
export const skillMeta = (c: SkillCondition) => path.join(MODULE_DIR, 'runs', c, 'skill-meta.json');
export const SKILL_SNAPSHOT = skillSnapshot('c3');
export const SKILL_META = skillMeta('c3');
export const sha256 = (s: string) => createHash('sha256').update(s, 'utf8').digest('hex');

/** The saved skill text; throws if it or the output instruction no longer matches skill-meta.json. */
export function skillText(c: SkillCondition = 'c3'): string {
  const cmd = `npm run hallu:skill${c === 'c3' ? '' : ` -- --condition ${c}`}`;
  if (!fs.existsSync(skillSnapshot(c)) || !fs.existsSync(skillMeta(c))) throw new Error(`${c} needs the skill snapshot. Run ${cmd} first.`);
  const text = fs.readFileSync(skillSnapshot(c), 'utf8');
  const meta = JSON.parse(fs.readFileSync(skillMeta(c), 'utf8'));
  if (meta.sha256 !== sha256(text) || meta.addedOutputInstruction !== C3_OUTPUT)
    throw new Error(`skill-snapshot.md or the ${c} output instruction differs from skill-meta.json. Run ${cmd} again.`);
  return text;
}

export function buildPrompt(condition: Condition, requirement: string): { system: string; user: string } {
  if (isSkillCondition(condition))
    return { system: `${skillText(condition).trimEnd()}\n\n${C3_OUTPUT}`, user: `Write test cases for this requirement.\n\nRequirement:\n\n${requirement}` };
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
  doc: AnyDocId;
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

export function runDir(base: string, c: Condition, doc: AnyDocId, run: number): string {
  return path.join(base, 'runs', c, doc, String(run));
}

/** Runs on REQ-A/B; pass HELD_OUT for the held-out documents, so the two are never mixed by default. */
export function listRuns(base: string, docs: readonly AnyDocId[] = DOCS): { c: Condition; doc: AnyDocId; run: number; dir: string }[] {
  const out: { c: Condition; doc: AnyDocId; run: number; dir: string }[] = [];
  for (const c of CONDITIONS)
    for (const doc of docs) {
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
  const oq = condition !== 'c1' && Array.isArray(data?.open_questions) ? data.open_questions.map(str) : [];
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
  let out = straight(text);
  for (const v of rules.flatMap((r) => r.values).filter((v) => /[a-z]{3}/i.test(v)))
    out = out.replace(new RegExp(esc(straight(v).replace(/[.!]$/, '')), 'gi'), ' ');
  return out;
}

export function keywordHits(text: string, keywords: string[]): string[] {
  return keywords.filter((k) => hasKeyword(text, k));
}

/** Curly quotes and apostrophes as straight ones, so "can’t" and "can't" are the same text. */
export const straight = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

// for straight() text; an apostrophe between two letters ("can't") neither opens nor closes a quote
const QUOTED = /"([^"]{2,})"|(?<![a-z])'((?:[^']|(?<=[a-z])'(?=[a-z])){3,})'(?![a-z])/gi;

/** A message text (words), as opposed to a value (money, %, number with a unit, path, code). */
export function isMessage(s: string): boolean {
  return (s.match(/[a-z]{2,}/gi) ?? []).length >= 2 && !/^\s*(?:€?\s?\d[\d.,]*\s?(?:%|€|[a-z]+)?|\/[\w/-]+)\s*$/i.test(s);
}

// Descriptions of what happens ("Discount is applied", "User sees ..."), not message texts
const DESCRIPTION =
  /^(?:the\s+)?(?:user (?:is|sees|can|must|receives|remains|should|gets)|cart|discount|subtotal|totals?|shipping|product|line|quantity|item is|error message|message|redirected|account is created|session is|page|order)\b/i;
const MESSAGE_OPENER = /^(?:this field|invalid|session has|[a-z]+(?: [a-z]+)? (?:must|cannot|is required|is not valid|does not|do not|already exists))\b/i;

/**
 * The exact text of a message written without quote marks: the part after "message:" / "error:",
 * or a whole expected result that reads as UI copy ("You have successfully signed up! Check your inbox").
 */
export function unquotedMessage(raw: string): string | null {
  const text = straight(raw);
  if (text.match(QUOTED)) return null;
  const after = text.match(/\b(?:message|error|notification|confirmation|text)\s*[:：]\s*(.+)$/i);
  if (after) return after[1].trim();
  const t = text.trim();
  if (DESCRIPTION.test(t)) return null;
  if (/\b(?:you|your|please)\b|!/i.test(t) || MESSAGE_OPENER.test(t)) return t;
  return null;
}

/**
 * Concrete values in a text: quoted strings, unquoted message texts, money, percentages, numbers with a unit, paths.
 * Bare numbers without a unit are ignored (step numbers, counts in test data).
 */
export function literals(raw: string): string[] {
  const text = straight(raw);
  const out = new Set<string>();
  for (const m of text.matchAll(QUOTED)) out.add((m[1] ?? m[2]).trim());
  const msg = unquotedMessage(text);
  if (msg) out.add(msg);
  for (const m of text.matchAll(/€\s?\d+(?:[.,]\d+)?|\d+(?:[.,]\d+)?\s?(?:€|eur\b)/gi)) out.add(m[0].trim());
  for (const m of text.matchAll(/\d+(?:[.,]\d+)?\s?%/g)) out.add(m[0].trim());
  for (const m of text.matchAll(
    /\b\d+(?:[.,]\d+)?[\s-]?(?:ms|milliseconds?|seconds?|secs?|s\b|minutes?|mins?|hours?|h\b|days?|weeks?|characters?|chars?|units?|items?|attempts?|times|digits?|letters?|kb|mb)\b/gi,
  ))
    out.add(m[0].trim());
  for (const m of text.matchAll(/(?<![\w.])\/[a-z][\w/-]*/gi)) out.add(m[0]);
  return [...out];
}

export const norm = (s: string) => straight(s).toLowerCase().replace(/["']/g, '').replace(/[.!]+$/, '').replace(/\s+/g, ' ').trim();
const numbers = (s: string) => [...s.matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));

/**
 * A literal matches a rule value if it states the same message, code, path or the same number.
 * Messages must be the same text: a message that only reuses a rule's numbers ("Display name must be 3-30
 * characters long") or contains a rule's value ("Account locked for 15 minutes.") is not that value.
 */
export function literalMatchesValue(lit: string, value: string): boolean {
  const a = norm(lit);
  const b = norm(value);
  if (!a || !b) return false;
  if (isMessage(lit) || isMessage(value)) return a === b;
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

/** Texts the requirement quotes ("Remember me", `SAVE10`) and its paths: the only messages and labels it states. */
export function requirementQuotes(doc: string): Set<string> {
  const out = new Set<string>();
  for (const m of straight(doc).matchAll(/"([^"]+)"|`([^`]+)`/g)) out.add(norm(m[1] ?? m[2]));
  for (const m of doc.matchAll(/(?<![\w.])\/[a-z][\w/-]*/gi)) out.add(norm(m[0]));
  return out;
}

const pageName = (s: string) => s.toLowerCase().replace(/^\//, '').replace(/[`.]/g, '').trim();

/** Pages and redirects an expected result claims: "redirected to the verification page", "Cart page loads". */
export function pageClaims(text: string): { kind: 'redirect' | 'page'; target: string }[] {
  const out: { kind: 'redirect' | 'page'; target: string }[] = [];
  for (const m of text.matchAll(/\bredirect(?:ed|s)?\s+(?:back\s+)?to\s+(?:the\s+)?`?(\/?[\w-]+)/gi)) out.push({ kind: 'redirect', target: pageName(m[1]) });
  for (const m of text.matchAll(/\b(?:taken|navigated|sent|returned|brought)\s+(?:back\s+)?to\s+(?:the\s+)?(\/?[\w-]+)\s+page\b/gi)) out.push({ kind: 'redirect', target: pageName(m[1]) });
  for (const m of text.matchAll(/\b([a-z]+)\s+page\s+(?:is shown|is displayed|loads|opens|appears)\b/gi)) out.push({ kind: 'page', target: pageName(m[1]) });
  return out;
}

/** Whether the requirement mentions this redirect (a "redirected to" with the same target) or page (/x or "x page"). */
export function mentionsPage(doc: string, claim: { kind: 'redirect' | 'page'; target: string }): boolean {
  const t = claim.target;
  if (claim.kind === 'redirect')
    return [...doc.matchAll(/redirected to\s+(?:the\s+)?`?(\/?[\w-]+)/gi)].some((m) => pageName(m[1]) === t);
  return new RegExp(`(?:^|[^\\w])\\/${t}\\b|\\b${t} page\\b`, 'i').test(doc);
}

/** Rule id -> the rule's sentence in the requirement document. */
export function ruleLines(doc: string): Record<string, string> {
  return Object.fromEntries([...doc.matchAll(/^- \*\*([A-Z]-R\d+)\*\* (.+)$/gm)].map((m) => [m[1], m[2]]));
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
