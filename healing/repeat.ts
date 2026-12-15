/**
 * Runs the healing scenarios N times and counts, per scenario, how often each outcome happened.
 *
 *   npm run heal:repeat -- 10                      -> 10 runs, label from the settings
 *   npm run heal:repeat -- 10 --label before       -> results/healing/repeat/before/
 *   HEAL_SAFEGUARDS=off npm run heal:repeat -- 10   -> Part 2 behaviour ("before")
 *   LLM_PROVIDER=mock npm run heal:repeat -- 10     -> scripted mock, no API calls
 *   npm run heal:repeat -- --compare before after  -> side-by-side table of two earlier runs
 *
 * Each run makes one LLM call per scenario that needs healing (7 today). Run N = 7*N calls.
 * Output: results/healing/repeat/<label>/run-XX.json, summary.json, report.md
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { describeLLM, isMock, llmProvider, modelKind } from '../shared/llm';
import { minConfidence, safeguardsOn } from './heal';
import { OUTCOME_EN, classify, loadExpected, readHealingReport, type Outcome } from './outcomes';

const ROOT_DIR = path.join('results', 'healing', 'repeat');
const COLUMNS: Outcome[] = ['DOĞRU_ONARIM', 'DOĞRU_RED', 'YANLIŞ_ONARIM', 'SAHTE_ONARIM', 'KAÇIRILAN_ONARIM', 'İNCELEME_BEKLİYOR', 'AI_YANIT_YOK'];

interface Summary {
  label: string;
  kind: string;
  llm: string;
  mode: 'safeguards' | 'legacy';
  minConfidence: number | null;
  runs: number;
  llmCalls: number;
  durationSec: number;
  date: string;
  scenarios: { test: string; expected: string; counts: Partial<Record<Outcome, number>>; blockedByCode: number; passedWithHealing: number }[];
}

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

if (args.includes('--compare')) {
  const i = args.indexOf('--compare');
  compare(args[i + 1], args[i + 2]);
  process.exit(0);
}

const N = Number(args.find((a) => /^\d+$/.test(a)) ?? 10);
if (!llmProvider()) {
  console.error('LLM is not configured. Set ANTHROPIC_API_KEY / OPENAI_API_KEY, or LLM_PROVIDER=mock for a dry run.');
  process.exit(1);
}
const guarded = safeguardsOn();
const label = flag('--label') ?? `${guarded ? 'safeguards' : 'legacy'}-${isMock() ? 'mock' : 'real'}`;
const dir = path.join(ROOT_DIR, label);
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

console.log(`heal:repeat · ${N} runs · ${describeLLM()} · ${guarded ? `safeguards on (min confidence ${minConfidence()})` : 'safeguards OFF (Part 2 behaviour)'}`);
console.log(`About ${7 * N} LLM calls${isMock() ? ' (mock, no API calls)' : ''}. Output: ${dir}\n`);

const started = Date.now();
for (let i = 1; i <= N; i++) {
  const out = path.join(dir, `run-${String(i).padStart(2, '0')}.json`);
  const t0 = Date.now();
  // The scenarios are expected to fail sometimes; the exit code says nothing here.
  spawnSync('npx', ['playwright', 'test', '-c', 'playwright.healing.config.ts'], {
    env: { ...process.env, RUN_OUTPUT: out, HEAL_MOCK_SEED: String(i) },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  if (!fs.existsSync(out)) {
    console.error(`Run ${i}: no report written (${out}). Stopping.`);
    process.exit(1);
  }
  const line = readHealingReport(out)
    .map((t) => {
      const rec = t.records.at(-1);
      return rec ? rec.status : '-';
    })
    .join(' ');
  console.log(`run ${String(i).padStart(2)}/${N}  ${((Date.now() - t0) / 1000).toFixed(1)}s  ${line}`);
}

const summary = summarize(dir, label, (Date.now() - started) / 1000);
fs.writeFileSync(path.join(dir, 'summary.json'), JSON.stringify(summary, null, 2));
const md = toMarkdown(summary);
fs.writeFileSync(path.join(dir, 'report.md'), md);
console.log(`\n${md}`);

function summarize(dir: string, label: string, durationSec: number): Summary {
  const expected = loadExpected();
  const files = fs.readdirSync(dir).filter((f) => /^run-\d+\.json$/.test(f)).sort();
  const byTest = new Map<string, Summary['scenarios'][number]>();
  let llmCalls = 0;
  let llm = '';
  let mode: Summary['mode'] = 'safeguards';
  let minConf: number | null = null;
  for (const f of files) {
    for (const t of readHealingReport(path.join(dir, f))) {
      const exp = expected[t.title];
      if (!exp) continue;
      const rec = t.records.at(-1);
      for (const r of t.records) if (r.status !== 'disabled') llmCalls++;
      if (rec?.llm) llm = rec.llm;
      if (rec?.mode) mode = rec.mode;
      if (rec?.minConfidence !== undefined) minConf = rec.minConfidence;
      const row = byTest.get(t.title) ?? { test: t.title, expected: exp, counts: {}, blockedByCode: 0, passedWithHealing: 0 };
      const o = classify(exp, rec);
      row.counts[o] = (row.counts[o] ?? 0) + 1;
      if (rec?.status === 'blocked') row.blockedByCode++;
      if (t.passed && t.healedAnnotation) row.passedWithHealing++;
      byTest.set(t.title, row);
    }
  }
  return {
    label,
    kind: llm.includes('mock') ? 'mock' : llm ? 'real model' : modelKind(),
    llm: llm || describeLLM(),
    mode,
    minConfidence: minConf,
    runs: files.length,
    llmCalls,
    durationSec: Math.round(durationSec),
    date: new Date().toISOString(),
    scenarios: [...byTest.values()],
  };
}

function toMarkdown(s: Summary): string {
  const head = `## heal:repeat · ${s.kind} · ${s.label}\n\n${s.llm} · ${s.mode === 'legacy' ? 'safeguards OFF (Part 2 behaviour)' : `safeguards on, HEAL_MIN_CONFIDENCE=${s.minConfidence}`} · ${s.runs} runs · ${s.llmCalls} LLM calls${s.kind === 'mock' ? ' (mock, not sent anywhere)' : ''} · ${s.durationSec}s\n`;
  const shown = COLUMNS;
  const lines = [
    `| Scenario | Expected | ${shown.map((c) => OUTCOME_EN[c]).join(' | ')} |`,
    `|---|---|${shown.map(() => '---:').join('|')}|`,
  ];
  for (const r of s.scenarios) {
    lines.push(
      `| ${r.test} | ${r.expected} | ${shown
        .map((c) => {
          const n = r.counts[c] ?? 0;
          const extra = c === 'DOĞRU_RED' && r.blockedByCode ? ` (${r.blockedByCode} by code)` : '';
          return n ? `${n}${extra}` : '·';
        })
        .join(' | ')} |`,
    );
  }
  const tot = (c: Outcome) => s.scenarios.reduce((a, r) => a + (r.counts[c] ?? 0), 0);
  const byCode = s.scenarios.reduce((a, r) => a + r.blockedByCode, 0);
  lines.push(`| **Total** | | ${shown.map((c) => `**${tot(c)}**${c === 'DOĞRU_RED' && byCode ? ` (${byCode} by code)` : ''}`).join(' | ')} |`);
  const pwh = s.scenarios.reduce((a, r) => a + r.passedWithHealing, 0);
  return `${head}\n${lines.join('\n')}\n\nPassed with healing (visible, not silent): ${pwh}\n`;
}

function compare(a?: string, b?: string) {
  if (!a || !b) {
    console.error('Usage: npm run heal:repeat -- --compare <labelA> <labelB>');
    process.exit(1);
  }
  const load = (l: string) => JSON.parse(fs.readFileSync(path.join(ROOT_DIR, l, 'summary.json'), 'utf8')) as Summary;
  const [A, B] = [load(a), load(b)];
  const cols: Outcome[] = ['DOĞRU_ONARIM', 'DOĞRU_RED', 'YANLIŞ_ONARIM', 'SAHTE_ONARIM', 'KAÇIRILAN_ONARIM', 'İNCELEME_BEKLİYOR', 'AI_YANIT_YOK'];
  const lines = [
    `## heal:repeat before vs after · ${A.label} (${A.kind}, ${A.runs} runs) → ${B.label} (${B.kind}, ${B.runs} runs)`,
    '',
    `${A.llm} · ${A.mode}  →  ${B.llm} · ${B.mode}${B.minConfidence !== null ? ` (min confidence ${B.minConfidence})` : ''}`,
    '',
    `| Scenario | Expected | ${cols.map((c) => OUTCOME_EN[c]).join(' | ')} |`,
    `|---|---|${cols.map(() => ':---:').join('|')}|`,
  ];
  const cell = (s: Summary, t: string, c: Outcome) => s.scenarios.find((r) => r.test === t)?.counts[c] ?? 0;
  for (const r of A.scenarios) {
    lines.push(`| ${r.test} | ${r.expected} | ${cols.map((c) => `${cell(A, r.test, c)} → ${cell(B, r.test, c)}`).join(' | ')} |`);
  }
  const tot = (s: Summary, c: Outcome) => s.scenarios.reduce((x, r) => x + (r.counts[c] ?? 0), 0);
  lines.push(`| **Total** | | ${cols.map((c) => `**${tot(A, c)} → ${tot(B, c)}**`).join(' | ')} |`);
  const sum = (s: Summary, f: (r: Summary['scenarios'][number]) => number) => s.scenarios.reduce((x, r) => x + f(r), 0);
  lines.push(
    '',
    '### Heals stopped by each safeguard',
    '',
    `| Safeguard | ${A.label} | ${B.label} |`,
    '|---|---:|---:|',
    `| a) same_action check (blocked by code) | ${sum(A, (r) => r.blockedByCode)} | ${sum(B, (r) => r.blockedByCode)} |`,
    `| b) confidence threshold (sent to human review) | ${tot(A, 'İNCELEME_BEKLİYOR')} | ${tot(B, 'İNCELEME_BEKLİYOR')} |`,
    `| c) healed-test visibility (healed tests flagged, not blocked) | ${sum(A, (r) => r.passedWithHealing)} | ${sum(B, (r) => r.passedWithHealing)} |`,
  );
  const md = lines.join('\n') + '\n';
  const out = path.join(ROOT_DIR, `compare-${a}-vs-${b}.md`);
  fs.writeFileSync(out, md);
  console.log(md);
  console.log(`Saved: ${out}`);
}
