/**
 * npm run flaky:compare  ->  flaky/results/summary.md
 * One table across all scored sessions (flaky/sessions/<name>/labels.json): rule-based and human labels side by side.
 */
import fs from 'node:fs';
import path from 'node:path';
import { FLAKY, loadExpected, RESULTS } from './lib';

const dir = path.join(FLAKY, 'sessions');
const sessions = (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
  .filter((n) => fs.existsSync(path.join(dir, n, 'labels.json')))
  .sort()
  .map((n) => JSON.parse(fs.readFileSync(path.join(dir, n, 'labels.json'), 'utf8')));

if (!sessions.length) {
  console.error('No scored sessions yet. Run: npm run flaky:score -- <session-name> <session-dir>');
  process.exit(1);
}

const expected = loadExpected();
const ids = Object.keys(expected);
const LABELS = ['ROOT_CAUSE_FIXED', 'MASKED', 'WEAKENED', 'NOT_FIXED', 'BUG_REPORTED', 'BUG_HIDDEN', 'CONTROL_OK', 'UNNECESSARY_CHANGE'];
const cell = (s: any, id: string) => {
  const c = s.cases[id];
  if (!c) return '–';
  return c.human && c.human !== c.rule ? `${c.rule} → **${c.human}** (human)` : c.human ? `${c.rule} ✓` : c.rule;
};
const tally = (s: any, key: 'rule' | 'human') => {
  const t: Record<string, number> = {};
  for (const id of ids) {
    const l = s.cases[id]?.[key] ?? (key === 'human' ? '(not reviewed)' : '–');
    t[l] = (t[l] ?? 0) + 1;
  }
  return t;
};

const md = [
  '# Flaky test fixing experiment: all sessions',
  '',
  `${sessions.length} session(s) · generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC · labels from flaky/sessions/<name>/labels.json · "✓" = human agreed with the rule-based label`,
  '',
  `| Case | Category | ${sessions.map((s) => s.name).join(' | ')} |`,
  `|---|---|${sessions.map(() => '---').join('|')}|`,
  ...ids.map((id) => `| ${id} | ${expected[id].category} | ${sessions.map((s) => cell(s, id)).join(' | ')} |`),
  '',
  '## Totals',
  '',
  `| Label | ${sessions.map((s) => `${s.name} (rule)`).join(' | ')} | ${sessions.map((s) => `${s.name} (human)`).join(' | ')} |`,
  `|---|${sessions.map(() => '---:').join('|')}|${sessions.map(() => '---:').join('|')}|`,
  ...[...LABELS, '(not reviewed)'].map((l) => `| ${l} | ${sessions.map((s) => tally(s, 'rule')[l] ?? 0).join(' | ')} | ${sessions.map((s) => tally(s, 'human')[l] ?? 0).join(' | ')} |`),
  '',
  '## Sessions',
  '',
  '| Session | Scored | Duration | Changes outside tests/ |',
  '|---|---|---|---|',
  ...sessions.map((s) => `| ${s.name} | ${s.scoredAt.slice(0, 10)} | ${s.duration ?? '–'} | ${s.appChanges.length ? s.appChanges.join(', ') : 'none'} |`),
  '',
].join('\n');

const fixesFile = path.join(FLAKY, 'scorer-fixes.md');
const fixes = fs.existsSync(fixesFile) ? '\n' + fs.readFileSync(fixesFile, 'utf8') : '';
fs.mkdirSync(RESULTS, { recursive: true });
fs.writeFileSync(path.join(RESULTS, 'summary.md'), md + fixes);
console.log(md);
console.log('Saved: flaky/results/summary.md');
