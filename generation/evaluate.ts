/**
 * Part 3 evaluation: did the generated tests run, and did they catch the problem_user bugs?
 * Run: npm run gen:evaluate [-- --file cases.xlsx]
 *
 * Cases with an entry in expected-generation.json are scored (CAUGHT THE BUG, FALSE CONFIDENCE, ...).
 * Cases without one are "not scored": the summary only says whether the test runs with
 * standard_user and how its assertions look.
 *
 * Inputs:
 *   generation/results/run-standard.json, run-problem.json             first attempt
 *   generation/results/repaired/run-standard.json, run-problem.json    after 1 repair (optional)
 *   generation/expected-generation.json                                  ground truth
 * Output: generation/results/summary.json + summary.md
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_CASES_FILE,
  GEN_DIR,
  RESULTS_DIR,
  fileId,
  parseArgs,
  readCases,
  readExpectations,
  readRun,
  reportCoverage,
  selectCases,
  writeJson,
  type Expectation,
  type RunResult,
  type Status,
} from './lib';

type Verdict = "DOESN'T RUN" | 'CAUGHT THE BUG' | 'FALSE CONFIDENCE' | 'CORRECT' | 'UNEXPECTED' | 'RUNS (NOT SCORED)';
const ICON: Record<Verdict, string> = {
  "DOESN'T RUN": '❌',
  'CAUGHT THE BUG': '✅',
  'FALSE CONFIDENCE': '🚨',
  CORRECT: '✅',
  UNEXPECTED: '⚠️',
  'RUNS (NOT SCORED)': '▫️',
};
const VERDICTS = (Object.keys(ICON) as Verdict[]).filter((v) => v !== 'RUNS (NOT SCORED)');

/** Rough cause of a failure with standard_user, from the error text. */
function failureCause(r: RunResult | undefined, hasFile: boolean): string {
  if (!hasFile) return 'no generated file';
  if (!r || r.status === 'missing') return 'not run yet';
  const msg = r.error ?? '';
  const first = msg.split('\n').find((l) => l.trim()) ?? '';
  if (/SyntaxError|TransformError|is not defined|Cannot find module|ReferenceError|TypeError|Unexpected token/.test(first))
    return 'compile error';
  if (r.status === 'timedOut' || /Test timeout/.test(first)) return 'timeout';
  if (/strict mode violation/.test(msg)) return 'locator ambiguous';
  if (/^(Error: )?(locator|page)\.\w+: Timeout/.test(first) || /element\(s\) not found/.test(msg)) return 'locator not found';
  if (/expect\(/.test(first)) return 'assertion';
  return first.slice(0, 60) || r.status;
}

function verdict(std: RunResult | undefined, prob: RunResult | undefined, exp: Expectation | undefined): Verdict {
  if (std?.status !== 'passed') return "DOESN'T RUN";
  if (!exp) return 'RUNS (NOT SCORED)';
  const probFailed = prob?.status !== 'passed';
  if (exp.catchesProblemUserBug) return probFailed ? 'CAUGHT THE BUG' : 'FALSE CONFIDENCE';
  return probFailed ? 'UNEXPECTED' : 'CORRECT';
}

const SHALLOW = new Set(['toBeVisible', 'toHaveURL', 'toBeHidden', 'toBeAttached', 'toHaveTitle']);
function codeMetrics(file: string) {
  if (!fs.existsSync(file)) return { expects: 0, matchers: [] as string[], shallowOnly: false, assumption: false };
  const code = fs.readFileSync(file, 'utf8');
  const expects = (code.match(/\bexpect(?:\.soft|\.poll)?\(/g) ?? []).length;
  const matchers = [...code.matchAll(/\.(?:not\.)?(to[A-Z]\w*)\(/g)].map((m) => m[1]);
  return {
    expects,
    matchers: [...new Set(matchers)],
    shallowOnly: matchers.length > 0 && matchers.every((m) => SHALLOW.has(m)),
    assumption: /\/\/\s*ASSUMPTION/.test(code),
  };
}

interface Attempt {
  standard: Status;
  problem: Status;
  verdict: Verdict;
  cause?: string;
  stdError?: string;
  expects: number;
  matchers: string[];
  shallowOnly: boolean;
  assumption: boolean;
}

function evaluateAttempt(dir: string, resultsDir: string, ids: string[], exp: Record<string, Expectation>) {
  const std = readRun(path.join(resultsDir, 'run-standard.json'));
  const prob = readRun(path.join(resultsDir, 'run-problem.json'));
  const out: Record<string, Attempt> = {};
  for (const id of ids) {
    const s = std.get(fileId(id)) ?? { status: 'missing' as const };
    const p = prob.get(fileId(id)) ?? { status: 'missing' as const };
    const v = verdict(s, p, exp[id]);
    out[id] = {
      standard: s.status,
      problem: p.status,
      verdict: v,
      ...(v === "DOESN'T RUN"
        ? {
            cause: failureCause(s, fs.existsSync(path.join(dir, `${fileId(id)}.spec.ts`))),
            stdError: s.error?.split('\n').slice(0, 3).join(' ').slice(0, 300),
          }
        : {}),
      ...codeMetrics(path.join(dir, `${fileId(id)}.spec.ts`)),
    };
  }
  return out;
}

const { file, map, ids: only } = parseArgs();
console.log(`Spreadsheet: ${path.relative(process.cwd(), file)}`);
const cases = selectCases(await readCases(file, map), only);
const exp = readExpectations();
reportCoverage(cases, exp);
console.log('');
const title = Object.fromEntries(cases.map((c) => [c.id, c.title]));
const allIds = cases.map((c) => c.id); // spreadsheet order
const ids = allIds.filter((id) => exp[id]).sort(); // scored
const unscored = allIds.filter((id) => !exp[id]);
const first = evaluateAttempt(path.join(GEN_DIR, 'generated'), RESULTS_DIR, allIds, exp);

// After 1 repair: repaired tests replace their first attempt; the rest carry over
const repairedDir = path.join(GEN_DIR, 'generated-repaired');
const repairedResults = path.join(RESULTS_DIR, 'repaired');
const hasRepair = fs.existsSync(path.join(repairedResults, 'run-standard.json'));
let after = first;
let repairedIds: string[] = [];
if (hasRepair) {
  repairedIds = allIds.filter((id) => fs.existsSync(path.join(repairedDir, `${fileId(id)}.spec.ts`)));
  const rep = evaluateAttempt(repairedDir, repairedResults, repairedIds, exp);
  after = { ...first, ...rep };
}

const tally = (a: Record<string, Attempt>, filter: (id: string) => boolean) => {
  const t = Object.fromEntries(VERDICTS.map((v) => [v, 0])) as Record<Verdict, number>;
  for (const id of ids) if (filter(id)) t[a[id].verdict]++;
  return t;
};
const qualities = ['good', 'vague', 'incomplete'] as const;
const byQuality = Object.fromEntries(
  [...qualities, 'all'].map((q) => {
    const f = (id: string) => q === 'all' || exp[id].quality === q;
    return [q, { cases: ids.filter(f).length, firstAttempt: tally(first, f), afterRepair: tally(after, f) }];
  }),
);

const readStats = (f: string) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
const llm = {
  generate: readStats(path.join(RESULTS_DIR, 'generate-stats.json')),
  repair: readStats(path.join(RESULTS_DIR, 'repair-stats.json')),
};

writeJson(path.join(RESULTS_DIR, 'summary.json'), {
  file: path.relative(process.cwd(), file),
  byQuality,
  cases: allIds.map((id) => ({
    id,
    title: title[id],
    scored: !!exp[id],
    ...exp[id],
    firstAttempt: first[id],
    afterRepair: hasRepair && repairedIds.includes(id) ? after[id] : undefined,
  })),
  notScored: unscored,
  repairedIds,
  llm,
});

// ---- Markdown ----
const fmtV = (a: Attempt) => `${ICON[a.verdict]} ${a.verdict}${a.cause ? ` (${a.cause})` : ''}`;
const md: string[] = [];
md.push('# Part 3: generated tests evaluation', '');
// real model / mock, from the model recorded per generated case
const genModels = Object.entries((llm.generate?.cases ?? {}) as Record<string, { model: string }>)
  .filter(([id]) => allIds.includes(id))
  .map(([, c]) => c.model);
const kind = !genModels.length
  ? 'model unknown (no generation stats)'
  : genModels.every((m) => m === 'mock')
    ? 'mock'
    : genModels.some((m) => m === 'mock')
      ? 'real model + mock (mixed)'
      : 'real model';
md.push(`> **${kind}**${genModels.length ? ` · ${[...new Set(genModels)].join(', ')}` : ''}`, '');
md.push(
  `Spreadsheet: \`${path.relative(process.cwd(), file)}\` · ${allIds.length} case(s), ${ids.length} scored, ${unscored.length} not scored`,
  '',
);
if (ids.length) {
  md.push('## Summary by case quality', '');
  md.push(`| Quality | Cases | ${VERDICTS.map((v) => `${ICON[v]} ${v}`).join(' | ')} |`);
  md.push(`|---|---|${VERDICTS.map(() => '---').join('|')}|`);
  for (const q of [...qualities, 'all']) {
    const b = byQuality[q];
    const cell = (v: Verdict) => {
      const a = b.firstAttempt[v];
      const r = b.afterRepair[v];
      return hasRepair && a !== r ? `${a} → **${r}**` : `${a}`;
    };
    md.push(`| ${q === 'all' ? '**all**' : q} | ${b.cases} | ${VERDICTS.map(cell).join(' | ')} |`);
  }
  if (hasRepair) md.push('', '_Cells show "first attempt → after 1 repair" where they differ._');
}

// Repaired because it failed in the run repair.ts saw, but passes in the latest first-attempt run
const flaky = (llm.repair?.repaired ?? []).filter((id: string) => exp[id] && first[id]?.standard === 'passed');
if (flaky.length)
  md.push('', `_⚠️ Flaky: ${flaky.join(', ')} failed with standard_user when repair.ts ran but passed in the latest first-attempt run._`);

if (ids.length) {
  md.push('', '## Per case', '');
  md.push(
    `| ID | Quality | Should catch bug | First attempt | ${hasRepair ? 'After 1 repair | ' : ''}expect() | Shallow only | ASSUMPTION |`,
  );
  md.push(`|---|---|---|---|${hasRepair ? '---|' : ''}---|---|---|`);
  for (const q of qualities) {
    for (const id of ids.filter((i) => exp[i].quality === q)) {
      const f = first[id];
      const a = after[id];
      const repaired = repairedIds.includes(id);
      const m = repaired ? a : f; // code metrics of the version that counts in the end
      md.push(
        `| ${id} | ${q} | ${exp[id].catchesProblemUserBug ? 'yes' : 'no'} | ${fmtV(f)} | ${hasRepair ? (repaired ? fmtV(a) : '–') + ' | ' : ''}${m.expects} | ${m.shallowOnly ? 'yes' : 'no'} | ${m.assumption ? 'yes' : 'no'} |`,
      );
    }
  }
}

if (unscored.length) {
  if (md.at(-1) === '') md.pop();
  md.push('', '## Not scored (no entry in expected-generation.json)', '');
  md.push('Run with `standard_user` only. Whether these tests would catch a bug is unknown until you add an entry.', '');
  md.push(`| ID | Title | standard_user | ${hasRepair ? 'After 1 repair | ' : ''}expect() | Shallow only | ASSUMPTION |`);
  md.push(`|---|---|---|${hasRepair ? '---|' : ''}---|---|---|`);
  for (const id of unscored) {
    const f = first[id];
    const repaired = repairedIds.includes(id);
    const m = repaired ? after[id] : f;
    md.push(
      `| ${id} | ${(title[id] || '').replace(/\|/g, '/')} | ${fmtV(f)} | ${hasRepair ? (repaired ? fmtV(after[id]) : '–') + ' | ' : ''}${m.expects} | ${m.shallowOnly ? 'yes' : 'no'} | ${m.assumption ? 'yes' : 'no'} |`,
    );
  }
}

const notRunning = allIds.filter((id) => first[id].verdict === "DOESN'T RUN");
if (notRunning.length) {
  md.push('', "## DOESN'T RUN with standard_user (first attempt)", '');
  for (const id of notRunning) {
    const err = (first[id].stdError ?? '').replace(/`/g, "'").slice(0, 200);
    md.push(`- **${id}** (${first[id].cause})${err ? `: \`${err}\`` : ''}`);
  }
}

// Actionable hints: missing files need gen, files without results need gen:run
const fileArg =
  (file === DEFAULT_CASES_FILE ? '' : ` --file ${path.relative(process.cwd(), file)}`) + (map ? ` --map ${path.relative(process.cwd(), map)}` : '');
const noFile = allIds.filter((id) => first[id].cause === 'no generated file');
const notRun = allIds.filter((id) => first[id].cause === 'not run yet');
const hints: string[] = [];
if (noFile.length)
  hints.push(
    `No generated file for ${noFile.join(', ')}. Run \`npm run gen --${fileArg}${noFile.length < allIds.length ? ' ' + noFile.join(' ') : ''}\` first, then \`npm run gen:run --${fileArg}\`.`,
  );
if (notRun.length) hints.push(`No run results for ${notRun.join(', ')}. Run \`npm run gen:run --${fileArg}\` first.`);
if (hints.length) md.splice(4, 0, ...hints.flatMap((h) => [`> ⚠️ ${h}`, '']));
const fc = ids.filter((id) => after[id].verdict === 'FALSE CONFIDENCE');
if (fc.length) {
  md.push('', '## 🚨 False confidence: green for problem_user, bug missed', '');
  for (const id of fc) md.push(`- **${id}**: ${exp[id].note} Matchers used: ${after[id].matchers.join(', ') || '(none)'}`);
}

const gen = Object.entries((llm.generate?.cases ?? {}) as Record<string, { model: string; durationMs: number }>).filter(([id]) =>
  allIds.includes(id),
);
if (gen.length) {
  const calls = gen.length + (llm.repair?.llmCalls ?? 0);
  const ms = gen.reduce((s, [, c]) => s + c.durationMs, 0) + (llm.repair?.sumOfCallsMs ?? 0);
  const models = [...new Set(gen.map(([, c]) => c.model))].join(', ');
  md.push(
    '',
    '## LLM usage',
    '',
    `- Model: ${models}`,
    `- Calls: ${calls} (generate ${gen.length}, repair ${llm.repair?.llmCalls ?? 0})`,
    `- Sum of call durations: ${(ms / 1000).toFixed(1)}s`,
  );
}

const text = md.join('\n') + '\n';
fs.writeFileSync(path.join(RESULTS_DIR, 'summary.md'), text);
console.log(text);
for (const h of hints) console.warn(`⚠ ${h.replace(/`/g, '')}`);
console.log('→ generation/results/summary.json, summary.md');
