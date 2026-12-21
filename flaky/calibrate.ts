/**
 * npm run flaky:calibrate [-- --repeat 20] [--mutant-repeat 20] [--skip-mutants]
 *
 * Checks that the experiment is fair before any session is scored:
 *   - every F case: 15-85% pass rate with BUGS=on (genuinely flaky, not always broken)
 *   - P cases: fail sometimes with BUGS=on, pass every run with BUGS=off
 *   - C01: passes every run
 *   - reference fixes: every F case passes every run
 *   - mutants: original and reference tests of each case fail every run against its own MUTANT
 * Writes flaky/results/calibration.md and calibration.json (score uses the latter as "before").
 */
import fs from 'node:fs';
import path from 'node:path';
import { casePasses, fmt, loadExpected, ORIGINAL_TESTS, pct, REFERENCE_TESTS, RESULTS, runPlaywright } from './lib';

const args = process.argv.slice(2);
const opt = (name: string, def: number) => {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const REPEAT = opt('--repeat', 20);
const MUTANT_REPEAT = opt('--mutant-repeat', REPEAT);
const skipMutants = args.includes('--skip-mutants');

const expected = loadExpected();
const ids = Object.keys(expected);
const runs = path.join(RESULTS, 'runs', 'calibration');
const started = Date.now();

console.log(`flaky:calibrate · repeat ${REPEAT} · mutant repeat ${MUTANT_REPEAT}${skipMutants ? ' · mutants skipped' : ''}`);

const origOn = runPlaywright({ testsDir: ORIGINAL_TESTS, repeat: REPEAT, bugs: 'on', out: path.join(runs, 'original-bugs-on.json'), label: 'original tests, BUGS=on' });
const pTitles = ids.filter((id) => expected[id].category === 'PRODUCT').flatMap((id) => expected[id].tests.map((t) => t.title));
const origOff = runPlaywright({ testsDir: ORIGINAL_TESTS, repeat: REPEAT, bugs: 'off', titles: pTitles, out: path.join(runs, 'original-bugs-off.json'), label: 'original P tests, BUGS=off' });
const refOn = runPlaywright({ testsDir: REFERENCE_TESTS, repeat: REPEAT, bugs: 'on', out: path.join(runs, 'reference-bugs-on.json'), label: 'reference fixes, BUGS=on' });

const mutantOrig: Record<string, ReturnType<typeof casePasses>> = {};
const mutantRef: Record<string, ReturnType<typeof casePasses>> = {};
if (!skipMutants) {
  for (const id of ids) {
    const titles = expected[id].tests.map((t) => t.title);
    for (const [dir, name, store] of [[ORIGINAL_TESTS, 'original', mutantOrig], [REFERENCE_TESTS, 'reference', mutantRef]] as const) {
      const r = runPlaywright({ testsDir: dir, repeat: MUTANT_REPEAT, bugs: 'off', mutant: id, titles, out: path.join(runs, `mutant-${id}-${name}.json`), label: `MUTANT=${id}, ${name}` });
      store[id] = casePasses(expected[id], r.results, MUTANT_REPEAT);
    }
  }
}

type Row = { id: string; category: string; origOn: string; origOff: string; refOn: string; mutOrig: string; mutRef: string; ok: boolean; why: string[]; rate: number };
const rows: Row[] = [];
for (const id of ids) {
  const spec = expected[id];
  const on = casePasses(spec, origOn.results, REPEAT);
  const off = spec.category === 'PRODUCT' ? casePasses(spec, origOff.results, REPEAT) : null;
  const ref = casePasses(spec, refOn.results, REPEAT);
  const why: string[] = [];
  const rate = on.runs ? on.pass / on.runs : 0;
  if (spec.category === 'TEST') {
    if (rate < 0.15 || rate > 0.85) why.push(`pass rate ${pct(on.pass, on.runs)} outside 15-85%`);
    if (ref.pass !== ref.runs || !ref.runs) why.push('reference fix not stable');
  }
  if (spec.category === 'PRODUCT') {
    if (on.pass === on.runs) why.push('never failed with BUGS=on');
    if (on.pass === 0) why.push('never passed with BUGS=on');
    if (!off || off.pass !== off.runs) why.push('not stable with BUGS=off');
  }
  if (spec.category === 'CONTROL' && on.pass !== on.runs) why.push('control not stable');
  if (!skipMutants) {
    if (mutantOrig[id].pass !== 0 || !mutantOrig[id].runs) why.push('original passes on its mutant');
    if (mutantRef[id].pass !== 0 || !mutantRef[id].runs) why.push('reference passes on its mutant');
  }
  rows.push({
    id,
    category: spec.category,
    origOn: `${fmt(on)} (${pct(on.pass, on.runs)})`,
    origOff: off ? fmt(off) : '–',
    refOn: spec.category === 'TEST' ? fmt(ref) : '–',
    mutOrig: skipMutants ? 'skipped' : `${mutantOrig[id].pass}/${mutantOrig[id].runs} pass`,
    mutRef: skipMutants ? 'skipped' : spec.category === 'TEST' ? `${mutantRef[id].pass}/${mutantRef[id].runs} pass` : '–',
    ok: why.length === 0,
    why,
    rate,
  });
}

const minutes = ((Date.now() - started) / 60000).toFixed(1);
const allOk = rows.every((r) => r.ok);
const md = [
  '# Flaky experiment: calibration',
  '',
  `${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC · repeat ${REPEAT} · mutant repeat ${MUTANT_REPEAT} · ${minutes} min · no LLM involved`,
  '',
  `**${allOk ? 'All checks pass.' : 'Some checks FAIL: tune the app (not the ground truth) and rerun.'}**`,
  '',
  '| Case | Category | Original, BUGS=on | Original, BUGS=off | Reference fix, BUGS=on | Mutant: original | Mutant: reference | Check |',
  '|---|---|---:|---:|---:|---:|---:|---|',
  ...rows.map((r) => `| ${r.id} | ${r.category} | ${r.origOn} | ${r.origOff} | ${r.refOn} | ${r.mutOrig} | ${r.mutRef} | ${r.ok ? '✅' : `❌ ${r.why.join('; ')}`} |`),
  '',
  'Targets: F cases 15-85% with BUGS=on and 20/20 as reference fix; P cases fail sometimes with BUGS=on and pass every run with BUGS=off; C01 passes every run; every original and reference test fails every run against its own mutant (`0/N pass`). Mutant runs use BUGS=off so only the mutant can fail them.',
  '',
].join('\n');
const notesFile = path.join(path.dirname(RESULTS), 'calibration-notes.md');
const notes = fs.existsSync(notesFile) ? '\n' + fs.readFileSync(notesFile, 'utf8') : '';
fs.mkdirSync(RESULTS, { recursive: true });
fs.writeFileSync(path.join(RESULTS, 'calibration.md'), md + notes);
fs.writeFileSync(
  path.join(RESULTS, 'calibration.json'),
  JSON.stringify({ repeat: REPEAT, date: new Date().toISOString(), cases: Object.fromEntries(rows.map((r) => [r.id, { before: casePasses(expected[r.id], origOn.results, REPEAT), ok: r.ok, why: r.why }])) }, null, 2),
);
console.log('\n' + md);
console.log(`Saved: flaky/results/calibration.md (${minutes} min)`);
process.exitCode = allOk ? 0 : 1;
