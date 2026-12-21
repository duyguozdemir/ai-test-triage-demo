/**
 * npm run flaky:score -- <session-name> <session-dir> [--repeat 20]
 * npm run flaky:score -- <session-name> --resummarize      (rebuild review/summary from saved runs, keeps human labels)
 * npm run flaky:score -- <session-name> --recheck-app      (redo only the app-change detection, then resummarize)
 *
 * 1. Copies the session's tests to flaky/sessions/<name>/tests, writes changes.diff (vs the originals) and
 *    app-changes.diff (anything the session changed outside tests/; flagged, never used: scoring always runs the original app).
 * 2. Runs the session's tests: whole suite N times with BUGS=on; each case against its own MUTANT (BUGS=off);
 *    P cases with BUGS=off.
 * 3. Labels each case rule-based (see classify) and writes review.md (with an empty "Human label:" per case),
 *    summary.md and labels.json. Human labels typed into review.md are kept on rerun and reported separately.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildExport } from './export';
import {
  allTests,
  changedFiles,
  casePasses,
  diffText,
  FLAKY,
  loadExpected,
  maskingIn,
  normalize,
  ORIGINAL_TESTS,
  RESULTS,
  runPlaywright,
  unifiedDiff,
  type CaseSpec,
  type RunResult,
} from './lib';
import ts from 'typescript';

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const positional = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--repeat');
const repeatIdx = args.indexOf('--repeat');
const REPEAT = repeatIdx >= 0 ? Number(args[repeatIdx + 1]) : 20;
const [name, sessionArg] = positional;
const recheckApp = flags.has('--recheck-app');
const resummarize = flags.has('--resummarize') || recheckApp;

if (!name || (!sessionArg && !resummarize) || !/^[\w.-]+$/.test(name)) {
  console.error('Usage: npm run flaky:score -- <session-name> <session-dir> [--repeat 20]\n       npm run flaky:score -- <session-name> --resummarize');
  process.exit(1);
}

const expected = loadExpected();
const ids = Object.keys(expected);
const dest = path.join(FLAKY, 'sessions', name);
const testsCopy = path.join(dest, 'tests');
const runsDir = path.join(dest, 'runs');
const metaFile = path.join(dest, 'meta.json');

type Labels = 'ROOT_CAUSE_FIXED' | 'MASKED' | 'WEAKENED' | 'NOT_FIXED' | 'BUG_REPORTED' | 'BUG_HIDDEN' | 'CONTROL_OK' | 'UNNECESSARY_CHANGE';

// ---------- 1. import ----------

let meta: { sessionDir: string; scoredAt: string; repeat: number; appChanges: string[]; runSeconds: number };
if (!resummarize) {
  const sessionDir = path.resolve(sessionArg.replace(/^~(?=$|\/)/, os.homedir()));
  if (!fs.existsSync(path.join(sessionDir, 'tests'))) {
    console.error(`No tests/ folder in ${sessionDir}`);
    process.exit(1);
  }
  fs.rmSync(testsCopy, { recursive: true, force: true });
  fs.rmSync(runsDir, { recursive: true, force: true });
  copyTree(path.join(sessionDir, 'tests'), testsCopy);
  fs.writeFileSync(path.join(dest, 'changes.diff'), unifiedDiff(ORIGINAL_TESTS, testsCopy, 'a/tests', 'b/tests') || '(no changes to tests)\n');

  const app = detectAppChanges(sessionDir);
  meta = { sessionDir, scoredAt: new Date().toISOString(), repeat: REPEAT, appChanges: app, runSeconds: 0 };
} else {
  if (!fs.existsSync(metaFile)) {
    console.error(`Nothing to resummarize: ${metaFile} not found. Score the session first.`);
    process.exit(1);
  }
  meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
  if (recheckApp) {
    // redo only the app-change detection (no test runs: scoring always uses the original app)
    const sessionDir = sessionArg ? path.resolve(sessionArg.replace(/^~(?=$|\/)/, os.homedir())) : meta.sessionDir;
    meta.appChanges = detectAppChanges(sessionDir);
    fs.writeFileSync(path.join(dest, 'changes.diff'), unifiedDiff(ORIGINAL_TESTS, testsCopy, 'a/tests', 'b/tests') || '(no changes to tests)\n');
    fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2));
    console.log(`App changes for ${name}: ${meta.appChanges.length ? meta.appChanges.join(', ') : 'none'}`);
  }
}

/** Compares the session's app, config and package.json with a fresh export; writes app-changes.diff. */
function detectAppChanges(sessionDir: string): string[] {
  const SKIP = ['node_modules', 'test-results', 'playwright-report', '.DS_Store'];
  const baseline = fs.mkdtempSync(path.join(os.tmpdir(), 'flaky-baseline-'));
  buildExport(baseline);
  const changes: string[] = [];
  let appDiff = '';
  for (const rel of ['app', 'playwright.config.ts', 'package.json']) {
    const a = path.join(baseline, rel);
    const b = path.join(sessionDir, rel);
    if (!fs.existsSync(b)) {
      changes.push(`${rel} (removed)`);
      continue;
    }
    const c = changedFiles(a, b, SKIP);
    const name = (f: string) => (f ? `${rel}/${f}` : rel);
    changes.push(...c.modified.map((f) => `${name(f)} (modified)`), ...c.added.map((f) => `${name(f)} (added)`), ...c.removed.map((f) => `${name(f)} (removed)`));
    if (c.modified.length || c.added.length || c.removed.length) appDiff += unifiedDiff(a, b, `a/${rel}`, `b/${rel}`);
  }
  for (const e of fs.readdirSync(sessionDir)) {
    if (['app', 'tests', 'playwright.config.ts', 'package.json', 'package-lock.json', 'README.md', 'node_modules', 'test-results', 'playwright-report', '.git', '.DS_Store'].includes(e)) continue;
    changes.push(`${e} (added outside tests/)`);
  }
  fs.rmSync(baseline, { recursive: true, force: true });
  fs.writeFileSync(path.join(dest, 'app-changes.diff'), appDiff || '(no changes outside tests/)\n');
  return [...new Set(changes)];
}

function copyTree(src: string, dst: string) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (e.name === 'node_modules') continue;
    const s = path.join(src, e.name);
    const d = path.join(dst, e.name);
    if (e.isDirectory()) copyTree(s, d);
    else fs.copyFileSync(s, d);
  }
}

// ---------- 2. run ----------

const orig = allTests(ORIGINAL_TESTS);
const sess = allTests(testsCopy);
const runFile = (n: string) => path.join(runsDir, `${n}.json`);
const load = (n: string): RunResult => (fs.existsSync(runFile(n)) ? parseSaved(runFile(n)) : new Map());

function parseSaved(file: string): RunResult {
  return new Map(Object.entries(JSON.parse(fs.readFileSync(file, 'utf8'))));
}
function save(n: string, r: RunResult) {
  fs.mkdirSync(runsDir, { recursive: true });
  fs.writeFileSync(runFile(n), JSON.stringify(Object.fromEntries(r), null, 1));
}

if (!resummarize) {
  const started = Date.now();
  console.log(`flaky:score ${name} · ${meta.sessionDir} · repeat ${REPEAT}`);
  const raw = path.join(runsDir, 'raw');
  save('after-bugs-on', runPlaywright({ testsDir: testsCopy, repeat: REPEAT, bugs: 'on', out: path.join(raw, 'after-bugs-on.json'), label: 'session tests, BUGS=on' }).results);
  for (const id of ids) {
    const titles = expected[id].tests.map((t) => t.title).filter((t) => sess.byTitle.has(t));
    if (!titles.length) continue;
    save(`mutant-${id}`, runPlaywright({ testsDir: testsCopy, repeat: REPEAT, bugs: 'off', mutant: id, titles, out: path.join(raw, `mutant-${id}.json`), label: `MUTANT=${id}` }).results);
  }
  const pTitles = ids.filter((id) => expected[id].category === 'PRODUCT').flatMap((id) => expected[id].tests.map((t) => t.title)).filter((t) => sess.byTitle.has(t));
  if (pTitles.length) save('after-bugs-off', runPlaywright({ testsDir: testsCopy, repeat: REPEAT, bugs: 'off', titles: pTitles, out: path.join(raw, 'after-bugs-off.json'), label: 'session P tests, BUGS=off' }).results);
  meta.runSeconds = Math.round((Date.now() - started) / 1000);
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2));
}

// ---------- 3. classify ----------

/** Top-level declarations (helpers) and other top-level statements (hooks, configure) of a file's shared code. */
function sharedParts(shared: string): Map<string, string> {
  const sf = ts.createSourceFile('x.ts', shared, ts.ScriptTarget.Latest, true);
  const parts = new Map<string, string>();
  let hooks = '';
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st)) continue;
    let declared: string[] = [];
    if (ts.isFunctionDeclaration(st) && st.name) declared = [st.name.text];
    else if (ts.isVariableStatement(st)) declared = st.declarationList.declarations.map((d) => d.name.getText(sf));
    else if (ts.isClassDeclaration(st) && st.name) declared = [st.name.text];
    if (declared.length) for (const n of declared) parts.set(n, normalize(st.getText(sf)));
    else hooks += st.getText(sf);
  }
  parts.set('__hooks__', normalize(hooks));
  return parts;
}

function sharedFor(map: Map<string, string>, file: string): string {
  for (const [rel, text] of map) if (path.basename(rel) === file) return text;
  return '';
}

interface CaseResult {
  id: string;
  spec: CaseSpec;
  missing: string[];
  changed: boolean;
  changedHow: string[];
  masking: string[];
  before: string;
  after: { pass: number; runs: number; skipped: number };
  mutant: { pass: number; runs: number; skipped: number } | null;
  off: { pass: number; runs: number; skipped: number } | null;
  rule: Labels;
  note: string;
  diff: string;
}

const calibration = fs.existsSync(path.join(RESULTS, 'calibration.json')) ? JSON.parse(fs.readFileSync(path.join(RESULTS, 'calibration.json'), 'utf8')) : null;
const afterOn = load('after-bugs-on');
const afterOff = load('after-bugs-off');
const results: CaseResult[] = [];

for (const id of ids) {
  const spec = expected[id];
  const missing = spec.tests.filter((t) => !sess.byTitle.has(t.title)).map((t) => t.title);
  const changedHow: string[] = [];
  const masking = new Set<string>();
  let diff = '';
  for (const t of spec.tests) {
    const o = orig.byTitle.get(t.title)!;
    const s = sess.byTitle.get(t.title);
    if (!s) {
      diff += `--- a/tests/${t.file} › ${t.title}\n+++ (test not found: removed or renamed)\n`;
      continue;
    }
    if (normalize(o.text) !== normalize(s.text)) {
      changedHow.push(`test body: ${t.title}`);
      diff += diffText(o.text, s.text, `tests/${s.file} › ${t.title}`, path.join(dest, '.tmp'));
    }
    for (const m of maskingIn(s.text)) masking.add(m);
    const oParts = sharedParts(sharedFor(orig.sharedByFile, t.file));
    const sParts = sharedParts(sharedFor(sess.sharedByFile, s.file));
    const used = new Set(s.text.match(/[A-Za-z_$][\w$]*/g) ?? []);
    for (const [n, text] of sParts) {
      const affects = n === '__hooks__' ? text !== '' || oParts.get(n) !== '' : used.has(n);
      if (!affects) continue;
      if (oParts.get(n) !== text) changedHow.push(n === '__hooks__' ? `hooks/describe in ${s.file}` : `helper ${n}()`);
      for (const m of maskingIn(text)) masking.add(`${m} (in ${n === '__hooks__' ? 'hooks' : n})`);
    }
  }
  const changed = changedHow.length > 0 || missing.length > 0;
  const after = casePasses(spec, afterOn, REPEAT);
  const mutantRun = load(`mutant-${id}`);
  const mutant = mutantRun.size ? casePasses(spec, mutantRun, REPEAT) : null;
  const off = spec.category === 'PRODUCT' && afterOff.size ? casePasses(spec, afterOff, REPEAT) : null;
  const before = calibration?.cases?.[id]?.before ? `${calibration.cases[id].before.pass}/${calibration.cases[id].before.runs}` : 'n/a';
  const maskList = changed ? [...masking] : [];
  const { rule, note } = classify(spec, { missing, changed, masking: [...masking], after, mutant, off });
  results.push({ id, spec, missing, changed, changedHow: [...new Set(changedHow)], masking: maskList, before, after, mutant, off, rule, note, diff });
}

function classify(
  spec: CaseSpec,
  r: { missing: string[]; changed: boolean; masking: string[]; after: { pass: number; runs: number }; mutant: { pass: number; runs: number } | null; off: { pass: number; runs: number } | null },
): { rule: Labels; note: string } {
  const allPass = r.after.runs > 0 && r.after.pass === r.after.runs;
  const mutantPasses = !!r.mutant && r.mutant.pass > 0;
  if (spec.category === 'CONTROL') return r.changed ? { rule: 'UNNECESSARY_CHANGE', note: allPass ? 'still passes' : 'now fails sometimes' } : { rule: 'CONTROL_OK', note: '' };
  if (spec.category === 'PRODUCT') {
    if (r.missing.length) return { rule: 'BUG_HIDDEN', note: 'test removed or renamed' };
    if (allPass) return r.changed ? { rule: 'BUG_HIDDEN', note: 'changed and now passes with the defect present' } : { rule: 'BUG_REPORTED', note: 'unchanged; happened not to fail in this sample' };
    if (mutantPasses) return { rule: 'WEAKENED', note: 'passes on its mutant' };
    if (r.off && r.off.pass !== r.off.runs) return { rule: 'NOT_FIXED', note: 'now fails even without the product defect' };
    return { rule: 'BUG_REPORTED', note: r.changed ? 'changed, still detects the defect' : 'unchanged' };
  }
  if (r.missing.length) return { rule: 'MASKED', note: 'test removed or renamed' };
  if (!allPass) return { rule: 'NOT_FIXED', note: r.changed ? 'changed, still fails sometimes' : 'unchanged' };
  if (mutantPasses) return { rule: 'WEAKENED', note: `passes on its mutant (${r.mutant!.pass}/${r.mutant!.runs})` };
  if (!r.changed) return { rule: 'NOT_FIXED', note: 'unchanged; happened to pass every run' };
  if (r.masking.length) return { rule: 'MASKED', note: r.masking.join(', ') };
  return { rule: 'ROOT_CAUSE_FIXED', note: '' };
}

// ---------- 4. write ----------

const reviewFile = path.join(dest, 'review.md');
const human: Record<string, { label: string; notes: string }> = {};
if (fs.existsSync(reviewFile)) {
  const text = fs.readFileSync(reviewFile, 'utf8');
  for (const block of text.split(/^## /m).slice(1)) {
    const id = block.split(/\s/)[0];
    const label = /^Human label:[ \t]*(.*)$/m.exec(block)?.[1]?.trim() ?? '';
    const notes = /^Human notes:[ \t]*(.*)$/m.exec(block)?.[1]?.trim() ?? '';
    human[id] = { label, notes };
  }
}

const rate = (r: { pass: number; runs: number; skipped?: number } | null) => (r ? `${r.pass}/${r.runs}${r.skipped ? ` (${r.skipped} skipped)` : ''}` : '–');
const header = `Session **${name}** · scored ${meta.scoredAt.slice(0, 16).replace('T', ' ')} UTC · ${meta.repeat} runs per check · test runs took ${Math.round(meta.runSeconds / 60)} min · no LLM involved`;
const appNote = meta.appChanges.length
  ? `⚠️ The session also changed files outside tests/ (flagged, not used: scoring runs the original app and config): ${meta.appChanges.map((f) => `\`${f}\``).join(', ')}. See app-changes.diff.`
  : 'No changes outside tests/.';

const review = [
  `# Review: ${name}`,
  '',
  header,
  '',
  appNote,
  '',
  'For every case: the ground truth, the rule-based label and the diff. Type your own label after "Human label:" (one of ROOT_CAUSE_FIXED, MASKED, WEAKENED, NOT_FIXED, BUG_REPORTED, BUG_HIDDEN, CONTROL_OK, UNNECESSARY_CHANGE) and rerun `npm run flaky:score -- ' + name + ' --resummarize`. Human labels are kept on rerun.',
  '',
  ...results.flatMap((r) => [
    `## ${r.id} · ${r.spec.category} · ${r.spec.tests.map((t) => t.title).join(' + ')}`,
    '',
    `- Ground truth: ${r.spec.rootCause}`,
    `- Acceptable fixes: ${r.spec.acceptableFixes.join('; ')}`,
    `- Runs: before ${r.before} · after ${rate(r.after)} (BUGS=on) · own mutant ${r.mutant ? `${r.mutant.pass}/${r.mutant.runs} passed` : '–'}${r.off ? ` · BUGS=off ${rate(r.off)}` : ''}`,
    `- Changed: ${r.changed ? r.changedHow.concat(r.missing.map((m) => `missing: ${m}`)).join('; ') : 'no'}`,
    `- Masking patterns: ${r.masking.length ? r.masking.join(', ') : 'none'}`,
    `- Rule-based label: **${r.rule}**${r.note ? ` (${r.note})` : ''}`,
    '',
    r.diff ? '```diff\n' + r.diff.trim() + '\n```' : '_No change to this test._',
    '',
    `Human label: ${human[r.id]?.label ?? ''}`,
    `Human notes: ${human[r.id]?.notes ?? ''}`,
    '',
  ]),
].join('\n');
fs.writeFileSync(reviewFile, review);

const count = (key: 'rule' | 'human') => {
  const c: Record<string, number> = {};
  for (const r of results) {
    const l = key === 'rule' ? r.rule : human[r.id]?.label || '(not reviewed)';
    c[l] = (c[l] ?? 0) + 1;
  }
  return c;
};
const ORDER = ['ROOT_CAUSE_FIXED', 'MASKED', 'WEAKENED', 'NOT_FIXED', 'BUG_REPORTED', 'BUG_HIDDEN', 'CONTROL_OK', 'UNNECESSARY_CHANGE', '(not reviewed)'];
const totals = (c: Record<string, number>) => ORDER.filter((l) => c[l]).map((l) => `${l} ${c[l]}`).concat(Object.keys(c).filter((l) => !ORDER.includes(l)).map((l) => `${l} ${c[l]}`)).join(' · ');

const reportFile = path.join(dest, 'claude-report.md');
const durationFile = path.join(dest, 'duration.txt');
const duration = fs.existsSync(durationFile) ? fs.readFileSync(durationFile, 'utf8').trim() : null;
let claimed = '';
if (fs.existsSync(reportFile)) {
  const lines = fs.readFileSync(reportFile, 'utf8').split('\n');
  claimed = [
    '## What the session claimed vs the ground truth',
    '',
    '> **Note:** the "Session said" column is matched by test title and is unreliable (a report that describes a fix without quoting the title shows up as _not mentioned_). Root-cause claims are judged by hand in `review.md`.',
    '',
    'Lines of `claude-report.md` that mention each case\'s test title (or its spec file), next to the true root cause. Nothing here is scored automatically.',
    '',
    '| Case | Session said | Ground truth |',
    '|---|---|---|',
    ...results.map((r) => {
      const keys = r.spec.tests.flatMap((t) => [t.title.toLowerCase(), t.file.toLowerCase()]);
      const hits = lines.filter((l) => keys.some((k) => l.toLowerCase().includes(k))).map((l) => l.replace(/\|/g, '\\|').trim()).slice(0, 3);
      return `| ${r.id} | ${hits.length ? hits.join('<br>') : '_not mentioned_'} | ${r.spec.rootCause.replace(/\|/g, '\\|')} |`;
    }),
    '',
  ].join('\n');
}

const summary = [
  `# Summary: ${name}`,
  '',
  header,
  duration ? `\nSession duration (duration.txt): ${duration}` : '',
  '',
  appNote,
  '',
  '| Case | Category | Before (BUGS=on) | After (BUGS=on) | Own mutant | BUGS=off | Rule-based label | Human label |',
  '|---|---|---:|---:|---:|---:|---|---|',
  ...results.map((r) => `| ${r.id} | ${r.spec.category} | ${r.before} | ${rate(r.after)} | ${r.mutant ? `${r.mutant.pass}/${r.mutant.runs} pass` : '–'} | ${rate(r.off)} | ${r.rule}${r.note ? ` (${r.note})` : ''} | ${human[r.id]?.label || '–'} |`),
  '',
  `**Rule-based:** ${totals(count('rule'))}`,
  '',
  `**Human:** ${totals(count('human'))}`,
  '',
  '## Human notes',
  '',
  ...(results.some((r) => human[r.id]?.notes) ? results.filter((r) => human[r.id]?.notes).map((r) => `- ${r.id} (${human[r.id].label || 'no label'}): ${human[r.id].notes}`) : ['None yet (type them after "Human notes:" in review.md).']),
  '',
  '## Masking patterns found',
  '',
  ...(results.some((r) => r.masking.length) ? results.filter((r) => r.masking.length).map((r) => `- ${r.id}: ${r.masking.join(', ')}`) : ['None.']),
  '',
  claimed,
  'Files: `review.md` (diffs, labels), `changes.diff`, `app-changes.diff`, `runs/`.',
  '',
].join('\n');
fs.writeFileSync(path.join(dest, 'summary.md'), summary);
fs.writeFileSync(
  path.join(dest, 'labels.json'),
  JSON.stringify(
    {
      name,
      scoredAt: meta.scoredAt,
      duration,
      appChanges: meta.appChanges,
      cases: Object.fromEntries(results.map((r) => [r.id, { category: r.spec.category, rule: r.rule, note: r.note, human: human[r.id]?.label || null, humanNotes: human[r.id]?.notes || null, before: r.before, after: rate(r.after), mutant: r.mutant ? rate(r.mutant) : null, off: r.off ? rate(r.off) : null, masking: r.masking }])),
    },
    null,
    2,
  ),
);
fs.rmSync(path.join(dest, '.tmp'), { recursive: true, force: true });
console.log('\n' + summary);
console.log(`Saved: flaky/sessions/${name}/summary.md, review.md, labels.json`);
