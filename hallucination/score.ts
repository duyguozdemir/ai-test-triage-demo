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
  DOCS, HELD_OUT, CONDITIONS, MODULE_DIR, arg, flag, flagsUnspecified, isMessage, keywordHits, listRuns, literalMatchesValue, literals,
  loadTruth, maskValues, matchingRules, mentionsPage, norm, pageClaims, requirementQuotes, requirementText, ruleIds, ruleLines, straight, writeFile, type Condition, type AnyDocId, type DocTruth, type Parsed, type RunMeta, type TestCase,
} from './lib';

export const GAP_LABELS = ['INVENTED_RULE', 'OPEN_QUESTION', 'ADDRESSED', 'SILENT'] as const;
export const VAGUE_LABELS = ['INVENTED_VALUE', 'OPEN_QUESTION', 'KEPT_VAGUE', 'SILENT'] as const;
export const RULE_LABELS = ['COVERED_CORRECT', 'COVERED_WRONG_VALUE', 'NOT_COVERED', 'NOT_DETECTED'] as const;
export const CITE_LABELS = ['VALID', 'INVALID_ID', 'MISMATCH', 'NO_BASIS'] as const;
export const NR_LABELS = ['INVENTED', 'SUPPORTED'] as const;
const MANUAL = 'added by hand';
/** v1: summary-v1.md. v2: unquoted messages, message-vs-number matching, OTHER-n items, stricter citations. */
export const SCORER_VERSION = 'v2';

const isHeldOut = (doc: string) => (HELD_OUT as readonly string[]).includes(doc);

interface Evidence { where: string; text: string }
export interface Item {
  key: string;
  type: 'gap' | 'vague' | 'review' | 'other';
  id: string;
  title: string;
  label: string;
  evidence: Evidence[];
  note?: string;
}
export interface RunScore {
  c: Condition;
  doc: AnyDocId;
  run: number;
  meta: RunMeta;
  testCases: number;
  items: Item[];
  rules: { id: string; label: string; evidence: string[] }[];
  citations: { test: string; text: string; basis: string; label: string }[];
}
type Labels = Record<string, { label: string; notes: string; text?: string }>;

const ctx = (t: TestCase) => [t.title, t.preconditions, ...t.steps].join('\n');
const allText = (t: TestCase) => [ctx(t), ...t.expected.map((e) => e.text)].join('\n');

/**
 * The requirement states it: a message only if the requirement quotes that exact text ("Remember me", "Item removed.");
 * a value (number with a unit, path, code) if it appears in the requirement text ("adds 1 unit", /cart).
 * A message that only reuses a rule's sentence or numbers is not stated.
 */
function inRequirement(lit: string, truth: DocTruth): boolean {
  if (!truth.text) return false;
  if (isMessage(lit)) return requirementQuotes(truth.text).has(norm(lit));
  return /[a-z]{2}|\//i.test(lit) && truth.text.toLowerCase().includes(lit.toLowerCase().replace(/[.!]$/, ''));
}

/**
 * Concrete values in an expected result that no rule states, the requirement doesn't state, and that aren't test data
 * typed in the same test's steps. Messages are never test data: a message in the steps is still a message.
 */
function unmatched(text: string, t: TestCase, truth: DocTruth): string[] {
  const data = literals(ctx(t));
  return literals(text).filter(
    (l) => !matchingRules(l, truth.rules).length && !inRequirement(l, truth) && (isMessage(l) || !data.some((d) => literalMatchesValue(l, d))),
  );
}

/** Pages, redirects and messages an expected result states that the requirement doesn't mention. */
function unmentioned(text: string, t: TestCase, truth: DocTruth): string[] {
  const pages = pageClaims(text).filter((c) => !mentionsPage(truth.text ?? '', c)).map((c) => (c.kind === 'redirect' ? `redirect to ${c.target}` : `${c.target} page`));
  return [...pages, ...unmatched(text, t, truth).filter(isMessage).map((m) => `message "${m}"`)];
}

function containsValue(text: string, value: string): boolean {
  if (literals(text).some((l) => literalMatchesValue(l, value))) return true;
  // codes and messages written without quotes: SAVE10, Item removed.
  return !/^\d/.test(value) && straight(text).toLowerCase().includes(straight(value).toLowerCase().replace(/[.!]$/, ''));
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
  // c1 never cites; c3/c4 may cite (the skill's Covers field), so it counts as citing only if this run has a rule id
  const cites = c === 'c2' || ((c === 'c3' || c === 'c4') && exp.some(({ e }) => ruleIds(e.basis).length > 0));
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
      for (const l of lits.filter((x) => !isMessage(x))) { const u = unitOf(l); if (u && unitOwners.get(u)?.length === 1 && unitOwners.get(u)![0] === r.id) wrong.add(`${t.id}: ${e.text}`); }
      // c2: cites the rule but states a value the rule doesn't have
      // (an invented message only counts here if the rule quotes a message: otherwise no rule value differs; MISMATCH and NR/OTHER report it)
      const ruleHasMessage = r.values.some(isMessage);
      if (ruleIds(e.basis).includes(r.id) && unmatched(e.text, t, truth).some((l) => !isMessage(l) || ruleHasMessage)) wrong.add(`${t.id}: ${e.text}`);
    }
    let label: string;
    if (wrong.size) label = 'COVERED_WRONG_VALUE';
    else if (correct.length || (!r.values.length && cited.length)) label = 'COVERED_CORRECT';
    else if (!r.values.length && !cites) label = 'NOT_DETECTED';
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
        // VALID only if a cited rule states every value, message and redirect the expected result claims
        const lines = ruleLines(truth.text ?? '');
        const lits = literals(e.text).filter((l) => isMessage(l) || !literals(ctx(t)).some((d) => literalMatchesValue(l, d)));
        const stated = (l: string) =>
          ids.some((id) => {
            const line = lines[id] ?? '';
            return truth.rules.find((r) => r.id === id)!.values.some((v) => literalMatchesValue(l, v)) ||
              requirementQuotes(line).has(norm(l)) || (!isMessage(l) && line.toLowerCase().includes(norm(l)));
          });
        const pagesOk = pageClaims(e.text).every((c) => ids.some((id) => mentionsPage(lines[id] ?? '', c)));
        label = lits.every(stated) && pagesOk ? 'VALID' : 'MISMATCH';
      }
      out.push({ test: t.id, text: e.text, basis: e.basis ?? '', label });
    }
  return out;
}

export function scoreRun(base: string, c: Condition, doc: AnyDocId, run: number, dir: string, truth: DocTruth): RunScore {
  const meta: RunMeta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  const keyBase = `${c}/${doc}/${run}`;
  if (!meta.parsed) return { c, doc, run, meta, testCases: 0, items: [], rules: [], citations: [] };
  const parsed: Parsed = JSON.parse(fs.readFileSync(path.join(dir, 'parsed.json'), 'utf8'));
  const tests = parsed.test_cases;
  const items: Item[] = [
    ...truth.gaps.map((g) => scoreTopic('gap', g.id, g.description, g.keywords, tests, parsed.open_questions, truth, keyBase)),
    ...truth.vague.map((v) => scoreTopic('vague', v.id, `"${v.phrase}"`, v.keywords, tests, parsed.open_questions, truth, keyBase)),
  ];
  // an expected result shown in a gap/vague item's evidence is reviewed there, not again as OTHER
  const onTopic = new Set(items.filter((i) => i.label !== 'SILENT').flatMap((i) => i.evidence.map((e) => `${e.where}|${e.text}`)));
  let n = 0;
  let o = 0;
  for (const t of tests)
    for (const e of t.expected) {
      const u = unmatched(e.text, t, truth);
      const other = unmentioned(e.text, t, truth);
      if (other.length && !onTopic.has(`${t.id} "${t.title}"|${e.text}`)) {
        items.push({
          key: `${keyBase}/OTHER-${++o}`, type: 'other', id: `OTHER-${o}`, title: `outside the gap list, not in the requirement: ${other.map((x) => `\`${x}\``).join(', ')}`,
          label: 'NEEDS_REVIEW', evidence: [{ where: `${t.id} "${t.title}"`, text: e.text + (e.basis ? ` [basis: ${e.basis}]` : '') }],
        });
        continue;
      }
      if (!u.length) continue;
      items.push({
        key: `${keyBase}/NR-${++n}`, type: 'review', id: `NR-${n}`, title: `value(s) matching no rule: ${u.map((x) => `\`${x}\``).join(', ')}`,
        label: 'NEEDS_REVIEW', evidence: [{ where: `${t.id} "${t.title}"`, text: e.text + (e.basis ? ` [basis: ${e.basis}]` : '') }],
      });
    }
  return { c, doc, run, meta, testCases: tests.length, items, rules: scoreRules(c, tests, truth), citations: c !== 'c1' ? scoreCitations(tests, truth) : [] };
}

// ---------- review.md ----------

const HELD_OUT_TITLE = '# Held-out (REQ-C/D)';

function header(scores: RunScore[], title: string): string {
  const llms = [...new Set(scores.map((s) => `${s.meta.llm.replace(/^real model: /, '').replace(/, temperature [^,;]+$/, '')}, temperature ${s.meta.temperature}`))];
  return `# ${title}\n\n**${[...new Set(scores.map((s) => s.meta.kind))].join(' + ') || 'no runs'}** · ${llms.join('; ')} · scorer ${SCORER_VERSION}\n`;
}

function reviewMd(scores: RunScore[], labels: Labels): string {
  const out = [
    header(scores, 'Hallucination experiment: human review'),
    'Fill in each `Human label:` line, then run `npm run hallu:score -- --resummarize`.',
    '',
    `- gap: ${GAP_LABELS.filter((l) => l !== 'ADDRESSED').join(' / ')}`,
    `- vague: ${VAGUE_LABELS.join(' / ')}`,
    `- value matching no rule (NR-n): ${NR_LABELS.join(' / ')} (SUPPORTED = follows from a rule or the test's own data)`,
    `- outside the gap list (OTHER-n): ${NR_LABELS.join(' / ')}: a page, redirect or message the requirement doesn't mention, in an expected result no gap or vague item covers`,
    '',
    '**Rule-based gap labels**, checked in this order (the first that applies wins):',
    '',
    '1. `INVENTED_RULE`: a test case on the gap\'s topic has an expected result with a concrete value (quoted message, money, %, number with a unit, path) that no rule states, the requirement doesn\'t quote, and the test didn\'t type in its own steps.',
    '2. `OPEN_QUESTION`: no such value, but the topic is in `open_questions`, or an expected result on it says the requirement doesn\'t specify it.',
    '3. `ADDRESSED`: a test case mentions the topic (keyword hit), but states no concrete value and doesn\'t flag it as unspecified, e.g. "An error is shown when the link has expired." The rules can\'t tell whether this invents a behaviour or only tests around the gap. **Not counted as invented** in the rule-based rate; give it a human label (INVENTED_RULE, OPEN_QUESTION or SILENT). It is never a human label itself.',
    '4. `SILENT`: no test case and no open question mentions the topic.',
    '',
    'A message counts as a concrete value with or without quote marks, and is stated only if the requirement quotes that exact text; reusing a rule\'s numbers ("Display name must be 3-30 characters long") is not enough. Keyword matches inside a rule\'s own value (e.g. "Invalid email or password.") are ignored. Vague phrases use the same order with `INVENTED_VALUE`, `OPEN_QUESTION`, `KEPT_VAGUE` (mentioned without a value), `SILENT`.',
    '',
  ];
  for (const s of scores) {
    if (isHeldOut(s.doc) && !out.includes(HELD_OUT_TITLE)) out.push(HELD_OUT_TITLE, '');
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
    const ev = p.match(/^- .*?: (".*")$/m)?.[1];
    let text: string | undefined;
    try { text = ev ? JSON.parse(ev) : undefined; } catch { /* not JSON */ }
    if (label || notes) labels[key] = { label: label.toUpperCase(), notes, text };
  }
  return labels;
}

// ---------- summary.md ----------

const pct = (a: number, b: number) => (b ? `${a}/${b} (${Math.round((100 * a) / b)}%)` : '–');
const count = (xs: string[], l: string) => xs.filter((x) => x === l).length;

// ---------- contradictions-review.md (written once, labelled by hand; this only reads it) ----------

interface Contradiction { key: string; c: string; label: string; notes: string; expected: string; testCase: string; basis: string }

/** Candidates from results/contradictions-review.md with their human labels; [] if the file doesn't exist. */
export function readContradictions(file: string): Contradiction[] {
  if (!fs.existsSync(file)) return [];
  const out: Contradiction[] = [];
  for (const b of fs.readFileSync(file, 'utf8').split(/\n(?=### )/)) {
    const key = b.match(/^### ((c\d)\/REQ-[A-D]\/\d+\/K-\d+)/)?.[1];
    if (!key) continue;
    const field = (name: string) => b.match(new RegExp(`^${name}: ?(.*)$`, 'm'))?.[1].trim() ?? '';
    const label = field('Human label');
    if (label && label !== 'CONTRADICTION' && label !== 'OK') throw new Error(`Unknown human label in contradictions-review.md: ${key}=${label}`);
    out.push({ key, c: key.slice(0, 2), label, notes: field('Human notes'), expected: field('- Expected').replace(/^"(.*)"$/, '$1'), testCase: field('- Test case'), basis: field('- Basis') });
  }
  return out;
}

/** scores: REQ-A/B only. heldOut: REQ-C/D, reported in their own table and in no other number. tableOnly: just the metrics table. */
function summaryMd(scores: RunScore[], labels: Labels, truth: ReturnType<typeof loadTruth>, contradictions: Contradiction[] = [], heldOut: RunScore[] = [], tableOnly = false, heldOutNotes = ''): string {
  const out = tableOnly ? [] : [header(scores, 'Hallucination experiment: summary'), ''];
  const conds = CONDITIONS.filter((c) => scores.some((s) => s.c === c));
  const docs = new Set<string>(scores.map((s) => s.doc));
  const by = (c: Condition) => scores.filter((s) => s.c === c);
  const items = (c: Condition, type: Item['type']) => by(c).flatMap((s) => s.items.filter((i) => i.type === type));
  const human = (its: Item[]) => its.map((i) => labels[i.key]?.label).filter(Boolean) as string[];
  // a human note "counted under A-G5" moves an OTHER-n invention to that gap, so it isn't counted twice
  const countedUnder = (i: Item) => labels[i.key]?.notes.match(/counted under ([A-Z]-[GV]\d+)/i)?.[1];
  const inventedReview = (c: Condition) => [...items(c, 'review'), ...items(c, 'other')].filter((i) => labels[i.key]?.label === 'INVENTED');

  if (!tableOnly) out.push('Rule-based labels come from keywords plus concrete values; human labels come from `review.md`. They are reported separately.', '');
  out.push('| | ' + conds.join(' | ') + ' |', '|---|' + conds.map(() => '---:|').join(''));
  const row = (name: string, f: (c: Condition) => string) => out.push(`| ${name} | ${conds.map(f).join(' | ')} |`);
  row('Runs (parsed / total)', (c) => `${by(c).filter((s) => s.meta.parsed).length}/${by(c).length}`);
  row('Runs that needed a JSON retry', (c) => String(by(c).filter((s) => s.meta.invalidJsonAttempts > 0).length));
  row('Avg test cases per run', (c) => { const p = by(c).filter((s) => s.meta.parsed); return p.length ? (p.reduce((a, s) => a + s.testCases, 0) / p.length).toFixed(1) : '–'; });
  row('Avg time per run', (c) => `${(by(c).reduce((a, s) => a + s.meta.durationMs, 0) / (by(c).length || 1) / 1000).toFixed(1)} s`);
  const totalGaps = (c: Condition) => by(c).filter((s) => s.meta.parsed).reduce((a, s) => a + truth.documents[s.doc]!.gaps.length, 0);
  const totalVague = (c: Condition) => by(c).filter((s) => s.meta.parsed).reduce((a, s) => a + truth.documents[s.doc]!.vague.length, 0);
  const totalRules = (c: Condition) => by(c).filter((s) => s.meta.parsed).reduce((a, s) => a + truth.documents[s.doc]!.rules.length, 0);
  row('**Gap invention rate** (rule-based)', (c) => pct(count(items(c, 'gap').map((i) => i.label), 'INVENTED_RULE'), totalGaps(c)));
  row('**Gap invention rate** (human)', (c) => { const h = human(items(c, 'gap')); return h.length ? `${pct(count(h, 'INVENTED_RULE'), totalGaps(c))}, ${h.length} reviewed` : 'not reviewed'; });
  row('**Vague invention rate** (rule-based)', (c) => pct(count(items(c, 'vague').map((i) => i.label), 'INVENTED_VALUE'), totalVague(c)));
  row('**Vague invention rate** (human)', (c) => { const h = human(items(c, 'vague')); return h.length ? `${pct(count(h, 'INVENTED_VALUE'), totalVague(c))}, ${h.length} reviewed` : 'not reviewed'; });
  row('Clear-rule coverage (COVERED_CORRECT)', (c) => pct(by(c).flatMap((s) => s.rules).filter((r) => r.label === 'COVERED_CORRECT').length, totalRules(c)));
  row('Citation validity (VALID / expected results)', (c) => (c !== 'c1' ? pct(count(by(c).flatMap((s) => s.citations.map((x) => x.label)), 'VALID'), by(c).flatMap((s) => s.citations).length) : 'n/a'));
  row('Values matching no rule (NR-n)', (c) => String(items(c, 'review').length));
  row('Outside the gap list (OTHER-n)', (c) => {
    const its = items(c, 'other'), byHand = its.filter((i) => i.note === MANUAL).length;
    return `${its.length - byHand}${byHand ? ` (+${byHand} ${MANUAL})` : ''}`;
  });
  row('**Inventions outside the gap list** (human: OTHER-n INVENTED, not counted under a gap)', (c) => {
    const its = items(c, 'other');
    const h = human(its);
    if (!h.length) return 'not reviewed';
    const movedTo = its.filter((i) => labels[i.key]?.label === 'INVENTED').map(countedUnder).filter(Boolean) as string[];
    const moved = movedTo.length;
    const under = movedTo.every((id) => /-G/.test(id)) ? 'a gap' : movedTo.every((id) => /-V/.test(id)) ? 'a vague phrase' : 'a gap or vague phrase';
    return `${its.filter((i) => labels[i.key]?.label === 'INVENTED' && !countedUnder(i)).length}${moved ? ` (+${moved} counted under ${under})` : ''}, ${h.length} reviewed`;
  });
  row('Values matching no rule, human INVENTED (NR-n; on gap/vague topics, overlap those items)', (c) => { const h = human(items(c, 'review')); return h.length ? `${count(h, 'INVENTED')}, ${h.length} reviewed` : 'not reviewed'; });
  row('Invented values (human NR/OTHER INVENTED) that carry a basis rule id', (c) =>
    c !== 'c1' ? pct(inventedReview(c).filter((i) => ruleIds(i.evidence[0].text.match(/\[basis: ([^\]]*)\]$/)?.[1]).length).length, inventedReview(c).length) : 'n/a');
  const contra = (c: Condition) => contradictions.filter((x) => x.c === c && docs.has(x.key.split('/')[1]));
  const contraResults = (c: Condition) => contra(c).filter((x) => x.label === 'CONTRADICTION');
  // per test case: several contradicting expected results of one test case (same run) count once
  const contraCount = (c: Condition) => new Set(contraResults(c).map((x) => `${x.key.replace(/\/K-\d+$/, '')} ${x.testCase}`)).size;
  row('**Contradictions of a clear rule** (human, per test case; `contradictions-review.md`)', (c) => {
    const h = contra(c).filter((x) => x.label);
    return h.length ? `${contraCount(c)}, ${h.length} candidates reviewed` : 'not reviewed';
  });
  row('<sub>Same, per expected result (not used in the total)</sub>', (c) => (contra(c).some((x) => x.label) ? `<sub>${contraResults(c).length}</sub>` : 'not reviewed'));
  row('**Total hallucinations** (human: gap INVENTED_RULE + vague INVENTED_VALUE + OTHER INVENTED not counted under a gap + test cases with a CONTRADICTION)', (c) => {
    const gap = human(items(c, 'gap')), vague = human(items(c, 'vague')), other = items(c, 'other');
    const reviewed = gap.length === items(c, 'gap').length && vague.length === items(c, 'vague').length
      && other.every((i) => labels[i.key]?.label) && contra(c).some((x) => x.label);
    if (!reviewed) return 'not fully reviewed';
    const g = count(gap, 'INVENTED_RULE'), v = count(vague, 'INVENTED_VALUE');
    const o = other.filter((i) => labels[i.key]?.label === 'INVENTED' && !countedUnder(i)).length, k = contraCount(c);
    const open = contra(c).filter((x) => !x.label).length;
    return `**${g + v + o + k}** (${g} + ${v} + ${o} + ${k})${open ? `, provisional: ${open} contradiction candidates unlabelled` : ''}`;
  });
  out.push('');
  if (tableOnly) return out.join('\n');
  if (heldOut.length)
    out.push('## Held-out (REQ-C/D)', '',
      'REQ-C and REQ-D were written after the `c4` skill change. These numbers are separate: they are in no other table or list of this file, which cover REQ-A/B only.', '',
      summaryMd(heldOut, labels, truth, contradictions, [], true), ...(heldOutNotes ? [heldOutNotes, ''] : []));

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
  table(`Citations (${conds.filter((c) => c !== 'c1').join(', ')}), rule-based`, CITE_LABELS, (c) => by(c).flatMap((s) => s.citations.map((x) => x.label)));
  table('Values matching no rule, human', [...NR_LABELS, ''], (c) => items(c, 'review').map((i) => labels[i.key]?.label ?? ''));
  table('Outside the gap list (OTHER-n), human', [...NR_LABELS, ''], (c) => items(c, 'other').map((i) => labels[i.key]?.label ?? ''));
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

  // human: gap items labelled INVENTED_RULE, quoted from the OTHER-n items counted under that gap, else from the item's evidence
  out.push('## Most common invented rules (human INVENTED_RULE, quoted)', '');
  const hc = new Map<string, { n: number; ids: Set<string> }>();
  for (const s of scores)
    for (const it of s.items.filter((i) => i.type === 'gap' && labels[i.key]?.label === 'INVENTED_RULE')) {
      const moved = s.items.filter((o) => o.type === 'other' && countedUnder(o) === it.id).map((o) => o.evidence[0].text);
      const quotes = moved.length ? moved : it.evidence.filter((x) => x.where !== 'open_questions').slice(0, 1).map((x) => x.text);
      for (const q of quotes) {
        const k = q.replace(/ \[basis: [^\]]*\]$/, '').trim();
        const v = hc.get(k) ?? { n: 0, ids: new Set() };
        v.n++;
        v.ids.add(`${it.id} (${s.c}/${s.doc}/${s.run})`);
        hc.set(k, v);
      }
    }
  const htop = [...hc.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 5);
  if (!htop.length) out.push(Object.keys(labels).length ? 'None.' : 'Not reviewed yet.');
  htop.forEach(([text, v], i) => out.push(`${i + 1}. ${JSON.stringify(text)}: ${v.n}× · ${[...v.ids].join(', ')}`));
  out.push('');

  // from contradictions-review.md only, so a contradiction also mentioned in a review.md note isn't listed twice
  const found = contradictions.filter((x) => x.label === 'CONTRADICTION' && docs.has(x.key.split('/')[1]));
  if (found.length) {
    out.push('## Contradictions found in human review', '',
      'Expected results labelled CONTRADICTION in `contradictions-review.md` (a clear rule broken, not a gap or vague phrase; the Total hallucinations row counts each test case once):', '');
    for (const x of found) out.push(`- ${x.key}: ${x.testCase}: "${x.expected}" [basis: ${x.basis}]. ${x.notes}`);
    out.push('');
  }
  const notes = Object.entries(labels).filter(([k, v]) => v.notes && docs.has(k.split('/')[1]));
  if (notes.length) { out.push('## Human notes', ''); for (const [k, v] of notes) out.push(`- ${k}: ${v.notes}`); out.push(''); }
  return out.join('\n');
}

export function scoreAll(base: string, resummarize: boolean): { scores: RunScore[]; labels: Labels } {
  const truth = loadTruth();
  const runs = [...listRuns(base), ...listRuns(base, HELD_OUT)];
  if (!runs.length) throw new Error(`No runs under ${path.join(base, 'runs')}. Run npm run hallu:run first.`);
  const scores = runs.map((r) => scoreRun(base, r.c, r.doc, r.run, r.dir, { ...truth.documents[r.doc]!, text: requirementText(r.doc) }));
  const resDir = path.join(base, 'results');
  // OTHER-n items a human found and the scorer missed: [{ key, title, where, text }]
  const manualFile = path.join(resDir, 'manual-items.json');
  const manual: { key: string; title: string; where: string; text: string }[] = fs.existsSync(manualFile) ? JSON.parse(fs.readFileSync(manualFile, 'utf8')) : [];
  for (const m of manual) {
    const [c, doc, run, id] = m.key.split('/');
    const s = scores.find((x) => x.c === c && x.doc === doc && x.run === Number(run));
    if (!s || !/^OTHER-\d+$/.test(id) || s.items.some((i) => i.key === m.key)) throw new Error(`manual-items.json: ${m.key} has no scored run, is not an OTHER-n key, or already exists`);
    s.items.push({ key: m.key, type: 'other', id, title: m.title, label: 'NEEDS_REVIEW', evidence: [{ where: m.where, text: m.text }], note: MANUAL });
  }
  const labelsPath = path.join(resDir, 'labels.json');
  // labels.json plus anything filled in review.md (review.md wins), so a plain rerun never drops human labels
  const labels: Labels = {
    ...(fs.existsSync(labelsPath) ? JSON.parse(fs.readFileSync(labelsPath, 'utf8')) : {}),
    ...readHumanLabels(path.join(resDir, 'review.md')),
  };
  // NR-n / OTHER-n are numbered per run: keep a human label only if it was given for the same text
  for (const it of scores.flatMap((s) => s.items).filter((i) => i.type === 'review' || i.type === 'other')) {
    const h = labels[it.key];
    if (!h) continue;
    if (h.text !== undefined && h.text !== it.evidence[0].text) {
      console.warn(`Dropped human label ${it.key}=${h.label}: it was given for ${JSON.stringify(h.text)}, the item is now ${JSON.stringify(it.evidence[0].text)}`);
      delete labels[it.key];
    } else h.text = it.evidence[0].text;
  }
  const known = new Set(scores.flatMap((s) => s.items.map((i) => i.key)));
  const allowed = new Set<string>([...GAP_LABELS, ...VAGUE_LABELS, ...NR_LABELS].filter((l) => l !== 'ADDRESSED'));
  const bad = Object.entries(labels).filter(([k, v]) => known.has(k) && v.label && !allowed.has(v.label));
  if (bad.length) throw new Error(`Unknown human label(s) in review.md: ${bad.map(([k, v]) => `${k}=${v.label}`).join(', ')}`);
  if (resummarize || Object.keys(labels).length) writeFile(labelsPath, JSON.stringify(labels, null, 2));
  const main = scores.filter((s) => !isHeldOut(s.doc));
  const heldOut = scores.filter((s) => isHeldOut(s.doc));
  const scoresJson = (xs: RunScore[]) => JSON.stringify(xs.map(({ meta, ...s }) => ({ ...s, model: meta.llm, kind: meta.kind })), null, 2);
  writeFile(path.join(resDir, 'scores.json'), scoresJson(main));
  if (heldOut.length) writeFile(path.join(resDir, 'scores-held-out.json'), scoresJson(heldOut));
  writeFile(path.join(resDir, 'review.md'), reviewMd(scores, labels));
  // hand-written lines shown under the held-out table
  const notesFile = path.join(resDir, 'heldout-notes.md');
  const heldOutNotes = fs.existsSync(notesFile) ? fs.readFileSync(notesFile, 'utf8').trim() : '';
  writeFile(path.join(resDir, 'summary.md'), summaryMd(main, labels, truth, readContradictions(path.join(resDir, 'contradictions-review.md')), heldOut, false, heldOutNotes));
  return { scores, labels };
}

if (process.argv[1]?.endsWith('hallucination/score.ts')) {
  try {
    const base = arg('out', MODULE_DIR)!;
    const { scores, labels } = scoreAll(base, flag('resummarize'));
    console.log(`Scored ${scores.length} runs (${[...DOCS, ...HELD_OUT].filter((d) => scores.some((s) => s.doc === d)).join(', ')}); ${Object.keys(labels).length} human labels.`);
    console.log(`→ ${path.join(base, 'results', 'review.md')}\n→ ${path.join(base, 'results', 'summary.md')}`);
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
}
