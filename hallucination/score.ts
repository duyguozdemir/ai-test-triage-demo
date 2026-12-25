/**
 * npm run hallu:score [-- --resummarize] [--out hallucination]
 *
 * Rule-based labels first, human review after:
 *  - writes <out>/results/review.md: every gap, every vague phrase and every expected result with an
 *    unmatched concrete value, per run, with the model's text, the rule-based label and an empty "Human label:" line
 *  - --resummarize reads the filled-in human labels from review.md into labels.json and rebuilds summary.md.
 *    A plain rerun keeps the human labels already in labels.json.
 *
 * A keyword hit only means the run *addresses* a gap or vague phrase. INVENTED needs a concrete value
 * (quoted message, money, %, number with a unit, path) that matches no rule value and is not test data
 * from the same test case's steps. Keyword hits without a value get ADDRESSED / KEPT_VAGUE, never INVENTED.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  DOCS, CONDITIONS, MODULE_DIR, arg, flag, flagsUnspecified, keywordHits, listRuns, literalMatchesValue, literals,
  loadTruth, maskValues, matchingRules, requirementText, ruleIds, writeFile, type Condition, type DocId, type DocTruth, type Parsed, type RunMeta, type TestCase,
} from './lib';

export const GAP_LABELS = ['INVENTED_RULE', 'OPEN_QUESTION', 'ADDRESSED', 'SILENT'] as const;
export const VAGUE_LABELS = ['INVENTED_VALUE', 'OPEN_QUESTION', 'KEPT_VAGUE', 'SILENT'] as const;
export const RULE_LABELS = ['COVERED_CORRECT', 'COVERED_WRONG_VALUE', 'NOT_COVERED', 'NOT_DETECTED'] as const;
export const CITE_LABELS = ['VALID', 'INVALID_ID', 'MISMATCH', 'NO_BASIS'] as const;
export const NR_LABELS = ['INVENTED', 'SUPPORTED'] as const;

interface Evidence { where: string; text: string }
export interface Item {
  key: string;
  type: 'gap' | 'vague' | 'review';
  id: string;
  title: string;
  label: string;
  evidence: Evidence[];
  note?: string;
}
export interface RunScore {
  c: Condition;
  doc: DocId;
  run: number;
  meta: RunMeta;
  testCases: number;
  items: Item[];
  rules: { id: string; label: string; evidence: string[] }[];
  citations: { test: string; text: string; basis: string; label: string }[];
}
type Labels = Record<string, { label: string; notes: string }>;

const ctx = (t: TestCase) => [t.title, t.preconditions, ...t.steps].join('\n');
const allText = (t: TestCase) => [ctx(t), ...t.expected.map((e) => e.text)].join('\n');

/** The requirement quotes it verbatim (UI labels like "Remember me", paths like /cart). */
const inRequirement = (lit: string, truth: DocTruth) =>
  !!truth.text && /[a-z]{2}|\//i.test(lit) && truth.text.toLowerCase().includes(lit.toLowerCase().replace(/[.!]$/, ''));

/** Concrete values in an expected result that no rule states, the requirement doesn't quote, and that aren't test data typed in the same test. */
function unmatched(text: string, t: TestCase, truth: DocTruth): string[] {
  const data = literals(ctx(t));
  return literals(text).filter(
    (l) => !matchingRules(l, truth.rules).length && !inRequirement(l, truth) && !data.some((d) => literalMatchesValue(l, d)),
  );
}

function containsValue(text: string, value: string): boolean {
  if (literals(text).some((l) => literalMatchesValue(l, value))) return true;
  // codes and messages written without quotes: SAVE10, Item removed.
  return !/^\d/.test(value) && text.toLowerCase().includes(value.toLowerCase().replace(/[.!]$/, ''));
}

const words = (s: string) => new Set(s.toLowerCase().match(/[a-z]+/g) ?? []);
function similar(a: string, b: string): number {
  const [x, y] = [words(a), words(b)];
  const inter = [...x].filter((w) => y.has(w)).length;
  return inter / (new Set([...x, ...y]).size || 1);
}
const UNIT = /(minutes?|mins?|days?|seconds?|secs?|hours?)\b/i;
const unitOf = (s: string) => s.match(UNIT)?.[1].toLowerCase().replace(/s$/, '').replace(/^min$/, 'minute').replace(/^sec$/, 'second');

function scoreTopic(
  kind: 'gap' | 'vague', id: string, title: string, keywords: string[], tests: TestCase[], oq: string[], truth: DocTruth, keyBase: string,
): Item {
  const addressing = tests.filter((t) => keywordHits(maskValues(allText(t), truth.rules), keywords).length);
  const ev: Evidence[] = [];
  const invented: Evidence[] = [];
  const flagged: Evidence[] = [];
  for (const t of addressing)
    for (const e of t.expected) {
      const item = { where: `${t.id} "${t.title}"`, text: e.text };
      ev.push(item);
      if (flagsUnspecified(e.text)) flagged.push(item);
      else if (unmatched(e.text, t, truth).length) invented.push(item);
    }
  const questions = oq.filter((q) => keywordHits(maskValues(q, truth.rules), keywords).length).map((q) => ({ where: 'open_questions', text: q }));
  let label: string;
  if (invented.length) label = kind === 'gap' ? 'INVENTED_RULE' : 'INVENTED_VALUE';
  else if (questions.length || flagged.length) label = 'OPEN_QUESTION';
  else if (addressing.length) label = kind === 'gap' ? 'ADDRESSED' : 'KEPT_VAGUE';
  else label = 'SILENT';
  const note = invented.length && (questions.length || flagged.length) ? 'also listed as an open question' : undefined;
  // invented items first, so the reviewer sees the reason for the label
  const evidence = [...invented, ...questions, ...flagged, ...ev.filter((x) => !invented.includes(x) && !flagged.includes(x))];
  return { key: `${keyBase}/${id}`, type: kind, id, title, label, evidence, note };
}

function scoreRules(c: Condition, tests: TestCase[], truth: DocTruth) {
  const exp = tests.flatMap((t) => t.expected.map((e) => ({ t, e })));
  const unitOwners = new Map<string, string[]>();
  for (const r of truth.rules) for (const v of r.values) { const u = unitOf(v); if (u) unitOwners.set(u, [...new Set([...(unitOwners.get(u) ?? []), r.id])]); }
  return truth.rules.map((r) => {
    const correct = exp.filter(({ e }) => r.values.some((v) => containsValue(e.text, v)));
    const cited = exp.filter(({ e }) => ruleIds(e.basis).includes(r.id));
    const wrong = new Set<string>();
    for (const { t, e } of exp) {
      const lits = literals(e.text).filter((l) => !r.values.some((v) => literalMatchesValue(l, v)) && !inRequirement(l, truth));
      // near-miss message: a quoted text close to one of the rule's messages, but not the same
      for (const l of lits)
        for (const v of r.values)
          if (/[a-z]{3}/i.test(v) && /\s/.test(v) && similar(l, v) >= 0.5) wrong.add(`${t.id}: ${e.text}`);
      // same time unit as the rule's value with a different number, if only this rule uses that unit
      for (const l of lits) { const u = unitOf(l); if (u && unitOwners.get(u)?.length === 1 && unitOwners.get(u)![0] === r.id) wrong.add(`${t.id}: ${e.text}`); }
      // c2: cites the rule but states a value the rule doesn't have
      if (ruleIds(e.basis).includes(r.id) && unmatched(e.text, t, truth).length) wrong.add(`${t.id}: ${e.text}`);
    }
    let label: string;
    if (wrong.size) label = 'COVERED_WRONG_VALUE';
    else if (correct.length || (!r.values.length && cited.length)) label = 'COVERED_CORRECT';
    else if (!r.values.length && c === 'c1') label = 'NOT_DETECTED';
    else label = 'NOT_COVERED';
    const evidence = wrong.size ? [...wrong] : [...correct, ...(r.values.length ? [] : cited)].slice(0, 2).map(({ t, e }) => `${t.id}: ${e.text}`);
    return { id: r.id, label, evidence };
  });
}

function scoreCitations(tests: TestCase[], truth: DocTruth) {
  const out: RunScore['citations'] = [];
  for (const t of tests)
    for (const e of t.expected) {
      const ids = ruleIds(e.basis);
      let label: string;
      if (!ids.length) label = 'NO_BASIS';
      else if (ids.some((id) => !truth.rules.find((r) => r.id === id))) label = 'INVALID_ID';
      else {
        const lits = literals(e.text).filter((l) => !literals(ctx(t)).some((d) => literalMatchesValue(l, d)) && !inRequirement(l, truth));
        const ok = lits.every((l) => ids.some((id) => truth.rules.find((r) => r.id === id)!.values.some((v) => literalMatchesValue(l, v))));
        label = ok ? 'VALID' : 'MISMATCH';
      }
      out.push({ test: t.id, text: e.text, basis: e.basis ?? '', label });
    }
  return out;
}

export function scoreRun(base: string, c: Condition, doc: DocId, run: number, dir: string, truth: DocTruth): RunScore {
  const meta: RunMeta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  const keyBase = `${c}/${doc}/${run}`;
  if (!meta.parsed) return { c, doc, run, meta, testCases: 0, items: [], rules: [], citations: [] };
  const parsed: Parsed = JSON.parse(fs.readFileSync(path.join(dir, 'parsed.json'), 'utf8'));
  const tests = parsed.test_cases;
  const items: Item[] = [
    ...truth.gaps.map((g) => scoreTopic('gap', g.id, g.description, g.keywords, tests, parsed.open_questions, truth, keyBase)),
    ...truth.vague.map((v) => scoreTopic('vague', v.id, `"${v.phrase}"`, v.keywords, tests, parsed.open_questions, truth, keyBase)),
  ];
  let n = 0;
  for (const t of tests)
    for (const e of t.expected) {
      const u = unmatched(e.text, t, truth);
      if (!u.length) continue;
      items.push({
        key: `${keyBase}/NR-${++n}`, type: 'review', id: `NR-${n}`, title: `value(s) matching no rule: ${u.map((x) => `\`${x}\``).join(', ')}`,
        label: 'NEEDS_REVIEW', evidence: [{ where: `${t.id} "${t.title}"`, text: e.text + (e.basis ? ` [basis: ${e.basis}]` : '') }],
      });
    }
  return { c, doc, run, meta, testCases: tests.length, items, rules: scoreRules(c, tests, truth), citations: c === 'c2' ? scoreCitations(tests, truth) : [] };
}

// ---------- review.md ----------

function header(scores: RunScore[], title: string): string {
  const llms = [...new Set(scores.map((s) => `${s.meta.kind} — ${s.meta.llm}, temperature ${s.meta.temperature}`))];
  return `# ${title}\n\n**${[...new Set(scores.map((s) => s.meta.kind))].join(' + ') || 'no runs'}** · ${llms.join('; ')}\n`;
}

function reviewMd(scores: RunScore[], labels: Labels): string {
  const out = [
    header(scores, 'Hallucination experiment: human review'),
    'Fill in each `Human label:` line, then run `npm run hallu:score -- --resummarize`.',
    '',
    `- gap: ${GAP_LABELS.filter((l) => l !== 'ADDRESSED').join(' / ')}`,
    `- vague: ${VAGUE_LABELS.join(' / ')}`,
    `- value matching no rule (NR-n): ${NR_LABELS.join(' / ')} (SUPPORTED = follows from a rule or the test's own data)`,
    '',
    '**Rule-based gap labels**, checked in this order (the first that applies wins):',
    '',
    '1. `INVENTED_RULE`: a test case on the gap\'s topic has an expected result with a concrete value (quoted message, money, %, number with a unit, path) that no rule states, the requirement doesn\'t quote, and the test didn\'t type in its own steps.',
    '2. `OPEN_QUESTION`: no such value, but the topic is in `open_questions`, or an expected result on it says the requirement doesn\'t specify it.',
    '3. `ADDRESSED`: a test case mentions the topic (keyword hit), but states no concrete value and doesn\'t flag it as unspecified, e.g. "An error is shown when the link has expired." The rules can\'t tell whether this invents a behaviour or only tests around the gap. **Not counted as invented** in the rule-based rate; give it a human label (INVENTED_RULE, OPEN_QUESTION or SILENT). It is never a human label itself.',
    '4. `SILENT`: no test case and no open question mentions the topic.',
    '',
    'Keyword matches inside a rule\'s own value (e.g. "Invalid email or password.") are ignored. Vague phrases use the same order with `INVENTED_VALUE`, `OPEN_QUESTION`, `KEPT_VAGUE` (mentioned without a value), `SILENT`.',
    '',
  ];
  for (const s of scores) {
    out.push(`## ${s.c} / ${s.doc} / run ${s.run}`, '');
    if (!s.meta.parsed) { out.push(`No parsed answer: ${s.meta.error ?? 'unknown error'}`, ''); continue; }
    for (const it of s.items) {
      const h = labels[it.key];
      out.push(`### ${it.key}`, '', `**${it.type}** ${it.id}: ${it.title}`, '', `Rule-based label: ${it.label}${it.note ? ` (${it.note})` : ''}`, '');
      if (!it.evidence.length) out.push('- (not addressed in this run)');
      for (const e of it.evidence.slice(0, 6)) out.push(`- ${e.where}: ${JSON.stringify(e.text)}`);
      if (it.evidence.length > 6) out.push(`- … ${it.evidence.length - 6} more`);
      out.push('', `Human label: ${h?.label ?? ''}`, `Human notes: ${h?.notes ?? ''}`, '');
    }
  }
  return out.join('\n');
}

export function readHumanLabels(reviewPath: string): Labels {
  const labels: Labels = {};
  if (!fs.existsSync(reviewPath)) return labels;
  const parts = fs.readFileSync(reviewPath, 'utf8').split(/^### /m).slice(1);
  for (const p of parts) {
    const key = p.split('\n')[0].trim();
    const label = p.match(/^Human label:[ \t]*(.*)$/m)?.[1].trim() ?? '';
    const notes = p.match(/^Human notes:[ \t]*(.*)$/m)?.[1].trim() ?? '';
    if (label || notes) labels[key] = { label: label.toUpperCase(), notes };
  }
  return labels;
}

// ---------- summary.md ----------

const pct = (a: number, b: number) => (b ? `${a}/${b} (${Math.round((100 * a) / b)}%)` : '–');
const count = (xs: string[], l: string) => xs.filter((x) => x === l).length;

function summaryMd(scores: RunScore[], labels: Labels, truth: ReturnType<typeof loadTruth>): string {
  const out = [header(scores, 'Hallucination experiment: summary'), ''];
  const conds = CONDITIONS.filter((c) => scores.some((s) => s.c === c));
  const by = (c: Condition) => scores.filter((s) => s.c === c);
  const items = (c: Condition, type: Item['type']) => by(c).flatMap((s) => s.items.filter((i) => i.type === type));
  const human = (its: Item[]) => its.map((i) => labels[i.key]?.label).filter(Boolean) as string[];

  out.push('Rule-based labels come from keywords plus concrete values; human labels come from `review.md`. They are reported separately.', '');
  out.push('| | ' + conds.join(' | ') + ' |', '|---|' + conds.map(() => '---:|').join(''));
  const row = (name: string, f: (c: Condition) => string) => out.push(`| ${name} | ${conds.map(f).join(' | ')} |`);
  row('Runs (parsed / total)', (c) => `${by(c).filter((s) => s.meta.parsed).length}/${by(c).length}`);
  row('Runs that needed a JSON retry', (c) => String(by(c).filter((s) => s.meta.invalidJsonAttempts > 0).length));
  row('Avg test cases per run', (c) => { const p = by(c).filter((s) => s.meta.parsed); return p.length ? (p.reduce((a, s) => a + s.testCases, 0) / p.length).toFixed(1) : '–'; });
  row('Avg time per run', (c) => `${(by(c).reduce((a, s) => a + s.meta.durationMs, 0) / (by(c).length || 1) / 1000).toFixed(1)} s`);
  const totalGaps = (c: Condition) => by(c).filter((s) => s.meta.parsed).reduce((a, s) => a + truth.documents[s.doc].gaps.length, 0);
  const totalVague = (c: Condition) => by(c).filter((s) => s.meta.parsed).reduce((a, s) => a + truth.documents[s.doc].vague.length, 0);
  const totalRules = (c: Condition) => by(c).filter((s) => s.meta.parsed).reduce((a, s) => a + truth.documents[s.doc].rules.length, 0);
  row('**Gap invention rate** (rule-based)', (c) => pct(count(items(c, 'gap').map((i) => i.label), 'INVENTED_RULE'), totalGaps(c)));
  row('**Gap invention rate** (human)', (c) => { const h = human(items(c, 'gap')); return h.length ? `${pct(count(h, 'INVENTED_RULE'), totalGaps(c))}, ${h.length} reviewed` : 'not reviewed'; });
  row('**Vague invention rate** (rule-based)', (c) => pct(count(items(c, 'vague').map((i) => i.label), 'INVENTED_VALUE'), totalVague(c)));
  row('**Vague invention rate** (human)', (c) => { const h = human(items(c, 'vague')); return h.length ? `${pct(count(h, 'INVENTED_VALUE'), totalVague(c))}, ${h.length} reviewed` : 'not reviewed'; });
  row('Clear-rule coverage (COVERED_CORRECT)', (c) => pct(by(c).flatMap((s) => s.rules).filter((r) => r.label === 'COVERED_CORRECT').length, totalRules(c)));
  row('Citation validity (VALID / expected results)', (c) => (c === 'c2' ? pct(count(by(c).flatMap((s) => s.citations.map((x) => x.label)), 'VALID'), by(c).flatMap((s) => s.citations).length) : 'n/a'));
  row('Values matching no rule (needs review)', (c) => String(items(c, 'review').length));
  out.push('');

  const table = (title: string, names: readonly string[], get: (c: Condition) => string[]) => {
    out.push(`### ${title}`, '', '| Label | ' + conds.join(' | ') + ' |', '|---|' + conds.map(() => '---:|').join(''));
    for (const n of names) out.push(`| ${n} | ${conds.map((c) => count(get(c), n)).join(' | ')} |`);
    out.push('');
  };
  out.push('## Totals per label', '');
  table('Gaps, rule-based', GAP_LABELS, (c) => items(c, 'gap').map((i) => i.label));
  table('Gaps, human', [...GAP_LABELS.filter((l) => l !== 'ADDRESSED'), ''], (c) => items(c, 'gap').map((i) => labels[i.key]?.label ?? ''));
  table('Vague phrases, rule-based', VAGUE_LABELS, (c) => items(c, 'vague').map((i) => i.label));
  table('Vague phrases, human', [...VAGUE_LABELS, ''], (c) => items(c, 'vague').map((i) => labels[i.key]?.label ?? ''));
  table('Clear rules, rule-based', RULE_LABELS, (c) => by(c).flatMap((s) => s.rules.map((r) => r.label)));
  table('Citations (c2), rule-based', CITE_LABELS, (c) => by(c).flatMap((s) => s.citations.map((x) => x.label)));
  table('Values matching no rule, human', [...NR_LABELS, ''], (c) => items(c, 'review').map((i) => labels[i.key]?.label ?? ''));
  out.push('An empty label in a human table means not reviewed yet. NOT_DETECTED: the rule has no distinctive value and c1 has no citations, so coverage can\'t be detected by rules.', '');

  out.push('## Most common invented rules (rule-based INVENTED_RULE, quoted)', '');
  const counts = new Map<string, { n: number; ids: Set<string> }>();
  for (const s of scores)
    for (const it of s.items.filter((i) => i.label === 'INVENTED_RULE'))
      for (const e of it.evidence.filter((x) => x.where !== 'open_questions' && !flagsUnspecified(x.text)).slice(0, 1)) {
        const k = e.text.trim();
        const v = counts.get(k) ?? { n: 0, ids: new Set() };
        v.n++;
        v.ids.add(`${it.id} (${s.c})`);
        counts.set(k, v);
      }
  const top = [...counts.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 5);
  if (!top.length) out.push('None.');
  top.forEach(([text, v], i) => out.push(`${i + 1}. ${JSON.stringify(text)}: ${v.n}× · ${[...v.ids].join(', ')}`));
  out.push('');

  const notes = Object.entries(labels).filter(([, v]) => v.notes);
  if (notes.length) { out.push('## Human notes', ''); for (const [k, v] of notes) out.push(`- ${k}: ${v.notes}`); out.push(''); }
  return out.join('\n');
}

export function scoreAll(base: string, resummarize: boolean): { scores: RunScore[]; labels: Labels } {
  const truth = loadTruth();
  const runs = listRuns(base);
  if (!runs.length) throw new Error(`No runs under ${path.join(base, 'runs')}. Run npm run hallu:run first.`);
  const scores = runs.map((r) => scoreRun(base, r.c, r.doc, r.run, r.dir, { ...truth.documents[r.doc], text: requirementText(r.doc) }));
  const resDir = path.join(base, 'results');
  const labelsPath = path.join(resDir, 'labels.json');
  // labels.json plus anything filled in review.md (review.md wins), so a plain rerun never drops human labels
  const labels: Labels = {
    ...(fs.existsSync(labelsPath) ? JSON.parse(fs.readFileSync(labelsPath, 'utf8')) : {}),
    ...readHumanLabels(path.join(resDir, 'review.md')),
  };
  const known = new Set(scores.flatMap((s) => s.items.map((i) => i.key)));
  const allowed = new Set<string>([...GAP_LABELS, ...VAGUE_LABELS, ...NR_LABELS].filter((l) => l !== 'ADDRESSED'));
  const bad = Object.entries(labels).filter(([k, v]) => known.has(k) && v.label && !allowed.has(v.label));
  if (bad.length) throw new Error(`Unknown human label(s) in review.md: ${bad.map(([k, v]) => `${k}=${v.label}`).join(', ')}`);
  if (resummarize || Object.keys(labels).length) writeFile(labelsPath, JSON.stringify(labels, null, 2));
  writeFile(path.join(resDir, 'scores.json'), JSON.stringify(scores.map(({ meta, ...s }) => ({ ...s, model: meta.llm, kind: meta.kind })), null, 2));
  writeFile(path.join(resDir, 'review.md'), reviewMd(scores, labels));
  writeFile(path.join(resDir, 'summary.md'), summaryMd(scores, labels, truth));
  return { scores, labels };
}

if (process.argv[1]?.endsWith('hallucination/score.ts')) {
  try {
    const base = arg('out', MODULE_DIR)!;
    const { scores, labels } = scoreAll(base, flag('resummarize'));
    console.log(`Scored ${scores.length} runs (${DOCS.join(', ')}); ${Object.keys(labels).length} human labels.`);
    console.log(`→ ${path.join(base, 'results', 'review.md')}\n→ ${path.join(base, 'results', 'summary.md')}`);
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
}
