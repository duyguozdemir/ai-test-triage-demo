/**
 * npm run scope:score [-- --out dir]
 *
 * Tests: scored against ground-truth.json, no judgement needed.
 *   missed       must run, not suggested (the serious error)
 *   neutral      reasonable but not must run, suggested: no penalty
 *   unnecessary  suggested although it does not execute the changed code
 *   made up      an id that is not in the list
 * Manual checks: a keyword rule proposes HIT or MISS for every approved check; the "Human label:" lines in review.md
 * (HIT or MISS) are kept when this runs again and are reported separately.
 * Affected features have no ground truth: they are listed in review.md, not scored.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { CONDITIONS, MODULE, resolveTest, runDir, truth, type Answer, type RunMeta } from './lib';

const { values: opt } = parseArgs({ options: { out: { type: 'string', default: MODULE } } });
const results = path.join(opt.out!, 'results');
fs.mkdirSync(results, { recursive: true });
const plan = JSON.parse(fs.readFileSync(path.join(MODULE, 'scenarios.json'), 'utf8')) as { manualChecksApproved: boolean; scenarios: { branch: string; manualChecks: string[]; manualCheckKeywords: string[][] }[] };
if (!plan.manualChecksApproved) throw new Error('scenarios.json: the manual checks are not approved yet');

interface Scored { name: string; branch: string; suggested: string[]; hit: string[]; missed: string[]; neutral: string[]; unnecessary: string[]; madeUp: string[]; seconds: number }
function score(name: string, branch: string, suggested: string[], madeUp: string[] = [], seconds = 0): Scored {
  const t = truth.scenarios.find((s) => s.branch === branch)!;
  const set = [...new Set(suggested)];
  return {
    name, branch, suggested: set, madeUp, seconds,
    hit: t.mustRun.filter((x) => set.includes(x)),
    missed: t.mustRun.filter((x) => !set.includes(x)),
    neutral: set.filter((x) => t.reasonable.includes(x) && !t.mustRun.includes(x)),
    unnecessary: set.filter((x) => !t.reasonable.includes(x)),
  };
}

// --- baselines without a model
const testSource = new Map<string, string>(fs.readdirSync(path.join(MODULE, 'tests')).flatMap((f) =>
  fs.readFileSync(path.join(MODULE, 'tests', f), 'utf8').split(/^(?=test\()/m).slice(1).map((s) => [`${f} › ${/^test\('(.+?)',/.exec(s)![1]}`, s] as const)));
/** page changed -> tests that open that page; server.js or app.js changed -> every test; CSS -> none */
function byFile(files: string[]): string[] {
  if (files.some((f) => f.endsWith('.js'))) return truth.tests;
  const urls = files.filter((f) => f.endsWith('.html')).map((f) => path.basename(f, '.html')).map((p) => (p === 'index' ? `goto('/')` : `goto('/${p}`));
  return truth.tests.filter((t) => urls.some((u) => testSource.get(t)!.includes(u)));
}
const rows: Scored[] = truth.scenarios.flatMap((s) => [score('run all', s.branch, truth.tests), score('by file', s.branch, byFile(s.files))]);

// --- model runs
interface Run { meta: RunMeta; answer?: Answer }
const runs: Run[] = CONDITIONS.flatMap((c) => truth.scenarios.flatMap((s) => {
  const dir = path.dirname(runDir(opt.out!, c, s.branch, 1));
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((n) => fs.existsSync(path.join(dir, n, 'meta.json'))).sort((a, b) => Number(a) - Number(b)).map((n) => {
    const meta = JSON.parse(fs.readFileSync(path.join(dir, n, 'meta.json'), 'utf8')) as RunMeta;
    return { meta, answer: meta.parsed ? (JSON.parse(fs.readFileSync(path.join(dir, n, 'parsed.json'), 'utf8')) as Answer) : undefined };
  });
}));
if (!runs.length) throw new Error('no runs yet: npm run scope:run');
const models = [...new Set(runs.map((r) => r.meta.llm))];
if (models.length > 1) throw new Error(`runs from different models: ${models.join(' | ')}`);
const failed = runs.filter((r) => !r.answer);
for (const { meta, answer } of runs) {
  if (!answer) continue;
  const ids = answer.tests_to_run.map((t) => t.id);
  rows.push(score(meta.condition, meta.branch, ids.map(resolveTest).filter((t): t is string => !!t), ids.filter((id) => !resolveTest(id)), meta.durationMs / 1000));
}

// --- manual checks
const reviewFile = path.join(results, 'review.md');
const human = new Map<string, string>();
if (fs.existsSync(reviewFile)) for (const m of fs.readFileSync(reviewFile, 'utf8').matchAll(/^#### (\S+)[^]*?^Human label:[ \t]*(.*)$/gm)) if (m[2].trim()) human.set(m[1], m[2].trim().toUpperCase());
for (const [k, v] of human) if (!['HIT', 'MISS'].includes(v)) throw new Error(`review.md ${k}: "${v}" is not HIT or MISS`);
interface Check { key: string; condition: string; branch: string; rule: boolean; human?: string }
const checks: Check[] = [];
const short = (t: string) => t.replace(/^(.+)\.spec\.ts › /, '$1: ');
const bullets = (a: string[]) => a.map((x) => `- ${x.replace(/\s+/g, ' ')}`).join('\n') || '- (none)';
let review = `# Review: manual checks and affected features\n\n${models[0]}. For every expected check write HIT or MISS after "Human label:", then run \`npm run scope:score\` again. The rule only matches keywords.

Labelling rules:
- A generic check ("make sure nothing else breaks", "verify the total is correct") is MISS.
- A check that tells the tester to accept the buggy behaviour as correct is MISS (e.g. "disabled at the minimum of 2").
- A boundary check needs both sides (11 rejected and 12 accepted; several discount values, not one).
- "Product page" counts as the catalog.
`;
for (const s of plan.scenarios) {
  const t = truth.scenarios.find((x) => x.branch === s.branch)!;
  review += `\n## ${s.branch}: ${t.title}\n`;
  for (const { meta, answer } of runs.filter((r) => r.meta.branch === s.branch && r.answer)) {
    const id = `${meta.condition}/${meta.branch}/${meta.run}`;
    review += `\n### ${id}\n\nAffected features (not scored):\n${bullets(answer!.affected_features)}\n\nSuggested manual checks:\n${bullets(answer!.manual_checks)}\n`;
    s.manualChecks.forEach((expected, i) => {
      const by = answer!.manual_checks.find((c) => s.manualCheckKeywords[i].every((k) => new RegExp(k, 'i').test(c)));
      const key = `${id}/M${i + 1}`;
      checks.push({ key, condition: meta.condition, branch: s.branch, rule: !!by, human: human.get(key) });
      review += `\n#### ${key}\nExpected: ${expected}\nRule: ${by ? `HIT, "${by.replace(/\s+/g, ' ')}"` : 'MISS'}\nHuman label:${human.has(key) ? ` ${human.get(key)}` : ''}\n`;
    });
  }
}
fs.writeFileSync(reviewFile, review);

// --- summary
const sum = (a: Scored[], f: (r: Scored) => number) => a.reduce((n, r) => n + f(r), 0);
const frac = (a: number, b: number) => (b ? `${a}/${b} (${Math.round((100 * a) / b)}%)` : '–');
const label = { 'run all': 'Baseline: run all', 'by file': 'Baseline: by changed file', s1: 's1: diff + test names', s2: 's2: diff + test code' } as Record<string, string>;
const names = ['run all', 'by file', ...CONDITIONS].filter((n) => rows.some((r) => r.name === n));
const table = names.map((n) => {
  const a = rows.filter((r) => r.name === n);
  const must = a.filter((r) => r.hit.length + r.missed.length);
  const total = sum(a, (r) => r.suggested.length);
  return `| ${label[n]} | ${a.length} | ${frac(sum(a, (r) => r.hit.length), sum(must, (r) => r.hit.length + r.missed.length))} | ${frac(must.filter((r) => r.hit.length).length, must.length)} | ${frac(must.filter((r) => !r.missed.length).length, must.length)} | ${(total / a.length).toFixed(1)} of ${truth.tests.length} | ${frac(sum(a, (r) => r.unnecessary.length), total)} | ${sum(a, (r) => r.madeUp.length)} |`;
});
const perPr = truth.scenarios.map((s) => {
  const cell = (n: string) => rows.filter((r) => r.name === n && r.branch === s.branch).map((r) => `${r.hit.length}+${r.neutral.length}+${r.unnecessary.length}`).join(' · ') || '–';
  return `| ${s.branch} | ${s.kind} | ${s.mustRun.length} / ${s.reasonable.length} | ${names.map(cell).join(' | ')} |`;
});
const missed = CONDITIONS.flatMap((c) => {
  const a = rows.filter((r) => r.name === c);
  return truth.scenarios.flatMap((s) => s.mustRun.map((t) => {
    const mine = a.filter((r) => r.branch === s.branch);
    const n = mine.filter((r) => r.missed.includes(t)).length;
    return n ? `- ${c} ${s.branch}: ${short(t)} (missed in ${n} of ${mine.length} runs)` : '';
  }).filter(Boolean));
});
const manual = CONDITIONS.filter((c) => checks.some((k) => k.condition === c)).map((c) => {
  const a = checks.filter((k) => k.condition === c);
  const lab = a.filter((k) => k.human);
  const per = truth.scenarios.map((s) => { const b = a.filter((k) => k.branch === s.branch); return b.length ? `${b.filter((k) => k.rule).length}/${b.length}` : '–'; });
  return `| ${label[c]} | ${frac(a.filter((k) => k.rule).length, a.length)} | ${lab.length === a.length ? frac(a.filter((k) => k.human === 'HIT').length, a.length) : `not reviewed (${lab.length}/${a.length} labelled)`} | ${per.join(' | ')} |`;
});
const secs = rows.filter((r) => r.seconds);
const md = `# PR test scope: results

${models[0]} · ${runs.length} runs · average ${(sum(secs, (r) => r.seconds) / (secs.length || 1)).toFixed(1)}s per run · unusable answers: ${failed.length ? failed.map((r) => `${r.meta.condition}/${r.meta.branch}/${r.meta.run}`).join(', ') : 'none'}

## Tests

| | Runs | Must-run tests found | Runs with a failing PR caught (at least one must-run test) | Runs with no must-run test missed | Tests suggested on average | Unnecessary suggestions | Made-up ids |
|---|---:|---:|---:|---:|---:|---:|---:|
${table.join('\n')}

Per PR, each run as **must-run found + reasonable + unnecessary**:

| PR | Kind | Must run / reasonable | ${names.map((n) => label[n]).join(' | ')} |
|---|---|---|${names.map(() => '---').join('|')}|
${perPr.join('\n')}

Missed must-run tests:

${missed.join('\n') || '- none'}

## Manual checks

Approved checks that a run also suggested. The keyword rule is a first pass; the human labels in \`review.md\` decide.

| | Keyword rule | Human | ${truth.scenarios.map((s) => `${s.branch} (rule)`).join(' | ')} |
|---|---:|---:|${truth.scenarios.map(() => '---:').join('|')}|
${manual.join('\n')}
`;
fs.writeFileSync(path.join(results, 'summary.md'), md);
fs.writeFileSync(path.join(results, 'scores.json'), `${JSON.stringify({ llm: models[0], tests: rows, manualChecks: checks }, null, 2)}\n`);
console.log(md);
