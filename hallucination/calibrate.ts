/**
 * npm run hallu:calibrate
 *
 * Checks before the real run, written to hallucination/results/calibration.md:
 *  1. Leak check: every prompt is exactly the instructions + the requirement text; no gap/vague id,
 *     description or keyword reaches the prompt unless the requirement text itself contains it.
 *  2. Keyword overlap: gap/vague keywords that also match the clear rules, other topics or typical test data.
 *     --overlap-only --held-out: the same check for the held-out documents (REQ-C, REQ-D) → results/held-out-overlap.md.
 *  3. Dry run with LLM_PROVIDER=mock: 1 run per condition per document, generation + scoring + human-label readback,
 *     in hallucination/.dry-run/ (not committed). No API calls.
 */
import fs from 'node:fs';
import path from 'node:path';
import { DOCS, HELD_OUT, MODULE_DIR, buildPrompt, hasKeyword, maskValues, listRuns, loadTruth, requirementText, writeFile, type AnyDocId } from './lib';

// c3/c4 are not calibrated here: their system prompt is a third-party text, checked by npm run hallu:skill (results/<c>-leak-check.md)
const CONDITIONS = ['c1', 'c2'] as const;

process.env.LLM_PROVIDER = 'mock'; // the dry run never calls a real model
const { runAll } = await import('./run');
const { scoreAll } = await import('./score');

const DRY = path.join(MODULE_DIR, '.dry-run');
const truth = loadTruth();
const out: string[] = ['# Hallucination experiment: calibration', '', '**mock** · checks before the real run; no API calls were made.', ''];
let failed = 0;
const check = (ok: boolean, text: string) => { if (!ok) failed++; out.push(`- ${ok ? '✅' : '❌'} ${text}`); };

// ---------- 2. keyword overlap (also alone: --overlap-only) ----------
const TEST_DATA_HELD_OUT = [
  'test.user@example.com', 'reset.me@shop.test', 'NewPassw0rd1', 'Secret12345', 'abcdefghi1', 'https://shop.test/reset-password?token=abc123', '/login',
  'Order #10023', '€29.99', '€14.50', '2 × €14.50 = €29.00', '€25.05', 'quantity 2', 'Damaged', 'Changed my mind', 'delivered 10 days ago', '/orders',
];

function overlapSection(docs: readonly AnyDocId[] = DOCS, testData?: string[], title = '## 2. Keyword overlap'): string[] {
  const o: string[] = [];
  o.push(title, '', 'Gap/vague keywords (word-boundary, case-insensitive) that also match text a test case is likely to contain. Not failures: a keyword hit only marks a topic as addressed; INVENTED needs a concrete value no rule states.', '');
  const TEST_DATA = testData ?? [
    'test.user@example.com', 'Anna.Smith@Example.com', 'new_user+1@shop.test', 'Passw0rd!', 'Secret123', 'Anna', 'J@ne!',
    '€12.50', '€9.99', '€49.99', '€50.00', '€4.90', '€45.00', '€5.00', 'SAVE10', 'save10', 'FIVEOFF', '2 × €12.50 = €25.00', 'quantity 3', '/dashboard', '/cart',
  ];
  o.push('| Keyword | Topic | Also matches |', '|---|---|---|');
  let overlaps = 0;
  for (const doc of docs) {
    const t = truth.documents[doc]!;
    const text = requirementText(doc);
    const ruleLines = [...text.matchAll(/^- \*\*([A-Z]-R\d+)\*\* (.+)$/gm)].map((m) => ({ id: m[1], text: m[2] }));
    const topics = [...t.gaps, ...t.vague];
    for (const topic of topics)
      for (const k of topic.keywords) {
        const hits: string[] = [];
        for (const r of ruleLines) {
          const phraseHere = 'phrase' in topic && topic.phrase && r.text.includes(topic.phrase as string);
          if (hasKeyword(r.text, k))
            hits.push(`${r.id}${phraseHere ? ' (contains this vague phrase itself)' : !hasKeyword(maskValues(r.text, t.rules), k) ? ' (inside a rule value: ignored by the scorer)' : ''}`);
        }
        for (const v of t.vague) if (v.id !== topic.id && hasKeyword(v.phrase, k)) hits.push(`${v.id} phrase`);
        for (const o of topics) if (o.id !== topic.id && o.keywords.some((x) => hasKeyword(x, k))) hits.push(`${o.id} keywords`);
        for (const d of TEST_DATA) if (hasKeyword(d, k)) hits.push(`test data \`${d}\``);
        if (hits.length) { overlaps++; o.push(`| \`${k}\` | ${topic.id} | ${hits.join(', ')} |`); }
      }
  }
  if (!overlaps) o.push('| – | – | none |');
  o.push('', `Test data checked: ${TEST_DATA.map((d) => `\`${d}\``).join(', ')}`, '');
  return o;
}

if (process.argv.includes('--overlap-only') && process.argv.includes('--held-out')) {
  const sec = overlapSection(HELD_OUT, TEST_DATA_HELD_OUT, '## Keyword overlap: held-out documents (REQ-C, REQ-D)');
  const file = path.join(MODULE_DIR, 'results', 'held-out-overlap.md');
  writeFile(file, ['# Held-out documents: keyword overlap', '', 'Draft check before any run on REQ-C / REQ-D. No model calls.', '', ...sec].join('\n'));
  console.log(sec.join('\n'));
  process.exit(0);
}

if (process.argv.includes('--overlap-only')) {
  const sec = overlapSection();
  const file = path.join(MODULE_DIR, 'results', 'calibration.md');
  if (fs.existsSync(file)) {
    const md = fs.readFileSync(file, 'utf8');
    fs.writeFileSync(file, md.replace(/## 2\. Keyword overlap[\s\S]*?(?=## 3\.)/, sec.join('\n') + '\n'));
  }
  console.log(sec.join('\n'));
  process.exit(0);
}

// ---------- 3 first (it writes the prompts the leak check reads) ----------
fs.rmSync(DRY, { recursive: true, force: true });
const metas = await runAll({ base: DRY, conditions: [...CONDITIONS], docs: [...DOCS], runs: 1, force: true });

// ---------- 1. leak check ----------
out.push('## 1. Leak check', '');
const instructionsOf = (c: (typeof CONDITIONS)[number]) => buildPrompt(c, '').user.trimEnd();
for (const c of CONDITIONS) check(instructionsOf(c) === buildPrompt(c, 'x').user.replace(/x$/, '').trimEnd(), `${c}: instructions are the same for every document`);
for (const r of listRuns(DRY)) {
  const prompt = fs.readFileSync(path.join(r.dir, 'prompt.md'), 'utf8');
  const req = requirementText(r.doc);
  const want = buildPrompt(r.c, req);
  check(prompt === `# System\n\n${want.system}\n\n# User\n\n${want.user}`, `${r.c}/${r.doc}: prompt is exactly the ${r.c} instructions + ${r.doc}.md`);
  const allTopics = DOCS.flatMap((d) => [...truth.documents[d].gaps, ...truth.documents[d].vague]);
  const ids = allTopics.map((t) => t.id).filter((id) => prompt.includes(id));
  const descs = DOCS.flatMap((d) => truth.documents[d].gaps.map((g) => g.description)).filter((d) => prompt.includes(d));
  const kwLeaks = [...new Set(allTopics.flatMap((t) => t.keywords).filter((k) => hasKeyword(prompt, k) && !hasKeyword(req, k)))];
  check(!ids.length && !descs.length && !/expected-hallucination|ground truth/i.test(prompt),
    `${r.c}/${r.doc}: no gap/vague id, gap description or ground-truth reference in the prompt${ids.length ? ` (found ${ids.join(', ')})` : ''}`);
  check(!kwLeaks.length, `${r.c}/${r.doc}: no gap/vague keyword in the prompt outside the requirement text${kwLeaks.length ? ` (found: ${kwLeaks.join(', ')})` : ''}`);
}
const mockSrc = fs.readFileSync(path.join(MODULE_DIR, 'mock-model.ts'), 'utf8');
check(!/expected-hallucination|loadTruth|readFile/.test(mockSrc), 'mock model reads nothing but the prompt');
out.push('');

out.push(...overlapSection());

// ---------- 3. dry run ----------
out.push('## 3. Dry run (mock)', '', `\`LLM_PROVIDER=mock\`, 1 run per condition per document, in \`${DRY}/\`. The mock is scripted (\`mock-model.ts\`); these numbers only show the pipeline works.`, '');
check(metas.length === CONDITIONS.length * DOCS.length, `${metas.length} runs generated (${CONDITIONS.length} conditions × ${DOCS.length} documents)`);
check(metas.every((m) => m.parsed), 'every run parsed');
const retried = metas.filter((m) => m.invalidJsonAttempts > 0);
check(retried.length === 1 && fs.existsSync(path.join(DRY, 'runs', retried[0].condition, retried[0].doc, String(retried[0].run), 'raw-attempt-1.txt')),
  `invalid JSON on the first call was retried once and recorded (${retried.map((m) => `${m.condition}/${m.doc}`).join(', ')}: meta.json invalidJsonAttempts=1, raw-attempt-1.txt)`);
check(metas.every((m) => ['prompt.md', 'raw.txt', 'parsed.json', 'meta.json'].every((f) => fs.existsSync(path.join(DRY, 'runs', m.condition, m.doc, String(m.run), f)))),
  'each run folder has prompt.md, raw.txt, parsed.json, meta.json (time and model name in meta.json)');

let { scores } = scoreAll(DRY, false);
const items = scores.flatMap((s) => s.items);
const gapsTotal = DOCS.reduce((a, d) => a + truth.documents[d].gaps.length + truth.documents[d].vague.length, 0) * CONDITIONS.length;
check(items.filter((i) => i.type === 'gap' || i.type === 'vague').length === gapsTotal, `every gap and vague phrase of every run is in review.md (${gapsTotal} items)`);
const review = fs.readFileSync(path.join(DRY, 'results', 'review.md'), 'utf8');
check((review.match(/^Human label:/gm) ?? []).length === items.length, `every review item has a "Human label:" line (${items.length}, incl. ${items.filter((i) => i.type === 'review').length} values matching no rule)`);

// human-label readback: fill one label, resummarize, check it is reported separately
const target = items.find((i) => i.type === 'gap')!;
fs.writeFileSync(path.join(DRY, 'results', 'review.md'),
  review.replace(new RegExp(`(### ${target.key.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\n[\\s\\S]*?)Human label: \\n`), `$1Human label: SILENT\n`));
({ scores } = scoreAll(DRY, true));
const labels = JSON.parse(fs.readFileSync(path.join(DRY, 'results', 'labels.json'), 'utf8'));
const summary = fs.readFileSync(path.join(DRY, 'results', 'summary.md'), 'utf8');
check(labels[target.key]?.label === 'SILENT' && /1 reviewed/.test(summary), `--resummarize reads human labels back (labels.json) and summary.md reports them apart from rule-based labels (${target.key})`);
scoreAll(DRY, false);
check(JSON.parse(fs.readFileSync(path.join(DRY, 'results', 'labels.json'), 'utf8'))[target.key]?.label === 'SILENT', 'a plain rerun keeps the human label');

const tally = (type: string) => {
  const m = new Map<string, number>();
  for (const i of items.filter((x) => x.type === type)) m.set(i.label, (m.get(i.label) ?? 0) + 1);
  return [...m].map(([k, v]) => `${k} ${v}`).join(', ');
};
out.push('', `Rule-based labels in the dry run: gaps ${tally('gap')}; vague ${tally('vague')}; ${items.filter((i) => i.type === 'review').length} values matching no rule.`);
out.push(`Citations (c2): ${[...new Set(scores.flatMap((s) => s.citations.map((c) => c.label)))].map((l) => `${l} ${scores.flatMap((s) => s.citations).filter((c) => c.label === l).length}`).join(', ')}.`, '');
out.push(`**Result: ${failed ? `${failed} check(s) failed` : 'all checks passed'}.**`, '');

writeFile(path.join(MODULE_DIR, 'results', 'calibration.md'), out.join('\n'));
console.log(out.filter((l) => /^- [✅❌]|^\*\*Result/.test(l)).join('\n'));
console.log(`→ ${path.join(MODULE_DIR, 'results', 'calibration.md')}`);
process.exit(failed ? 1 : 0);
