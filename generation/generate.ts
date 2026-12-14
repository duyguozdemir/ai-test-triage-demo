/**
 * Part 3: manual test cases (your .xlsx or .csv) -> Playwright tests, one LLM call per case.
 *
 *   npm run gen                                   generation/manual-cases.xlsx, only cases without a generated file
 *   npm run gen -- --file path/to/cases.xlsx      another spreadsheet (.xlsx or .csv)
 *   npm run gen -- TC-13 TC-14                    (re)generate exactly these cases
 *   npm run gen -- --force                        regenerate every case in the spreadsheet
 *
 * Output:
 *   generation/generated/<ID>.spec.ts      the extracted ```ts block
 *   generation/results/raw/<ID>.json       raw response, duration, model
 *
 * The model only sees the case and the contract in SYSTEM_PROMPT.
 * expected-generation.json is read only to print which IDs will be scored; nothing from it
 * goes into a prompt.
 */
import fs from 'node:fs';
import path from 'node:path';
import { callLLM, llmProvider as llmConfigured } from '../shared/llm';
import { mockGenerationModel } from './mock-model';
import {
  GEN_DIR,
  MAX_TOKENS,
  RESULTS_DIR,
  SYSTEM_PROMPT,
  caseToPrompt,
  extractTs,
  fileId,
  mapLimit,
  modelName,
  parseArgs,
  readCases,
  readExpectations,
  reportCoverage,
  selectCases,
  writeJson,
} from './lib';

const OUT_DIR = path.join(GEN_DIR, 'generated');
const REPAIRED_DIR = path.join(GEN_DIR, 'generated-repaired');
const RAW_DIR = path.join(RESULTS_DIR, 'raw');

const { file, map, force, ids, flags } = parseArgs();
if (flags.length) console.warn(`⚠ Unknown option(s) ignored: ${flags.join(' ')}`);
console.log(`Spreadsheet: ${path.relative(process.cwd(), file)}`);
const all = await readCases(file, map);
reportCoverage(all, readExpectations());

const selected = selectCases(all, ids);
const outFile = (id: string) => path.join(OUT_DIR, `${fileId(id)}.spec.ts`);
// Named IDs are always regenerated; otherwise only cases that have no test yet, unless --force
const existing = ids.length || force ? [] : selected.filter((c) => fs.existsSync(outFile(c.id)));
const cases = selected.filter((c) => !existing.includes(c));
if (existing.length)
  console.log(
    `Skipping ${existing.length} case(s) that already have a generated file (--force to regenerate): ${existing.map((c) => c.id).join(', ')}`,
  );
if (!cases.length) {
  console.log('\nNothing to generate.');
  process.exit(0);
}

if (!llmConfigured()) {
  console.error('LLM is not configured (.env: ANTHROPIC_API_KEY or OPENAI_API_KEY / OPENAI_BASE_URL)');
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const model = modelName();
console.log(`\nGenerating ${cases.length} test(s) with ${model}...`);

const t0 = Date.now();
const results = await mapLimit(cases, 3, async (c) => {
  const user = caseToPrompt(c);
  const start = Date.now();
  let response = '';
  let error: string | undefined;
  try {
    response = await callLLM({ system: SYSTEM_PROMPT, user, maxTokens: MAX_TOKENS, mock: mockGenerationModel });
  } catch (e) {
    error = (e as Error).message;
  }
  const durationMs = Date.now() - start;
  const code = extractTs(response);
  // Only replace a test when new code came back; a failed call must not wipe a working test
  if (code) {
    fs.writeFileSync(outFile(c.id), code);
    // An earlier repair was based on the old code
    fs.rmSync(path.join(REPAIRED_DIR, `${fileId(c.id)}.spec.ts`), { force: true });
  }
  writeJson(path.join(RAW_DIR, `${fileId(c.id)}.json`), { id: c.id, model, durationMs, prompt: user, response, error, extracted: !!code });
  console.log(`${c.id}  ${(durationMs / 1000).toFixed(1)}s  ${error ? `ERROR ${error.slice(0, 120)}` : code ? 'ok' : 'NO ```ts BLOCK'}`);
  return { id: c.id, durationMs, ok: !!code, error, kept: !code && fs.existsSync(outFile(c.id)) };
});

const total = Date.now() - t0;
// Per case, merged across runs, so incremental generation still adds up in gen:evaluate.
// Only cases that got code count; a failed call says nothing about generation cost.
const STATS = path.join(RESULTS_DIR, 'generate-stats.json');
const prev = fs.existsSync(STATS) ? JSON.parse(fs.readFileSync(STATS, 'utf8')) : {};
writeJson(STATS, {
  cases: {
    ...(prev.cases ?? {}),
    ...Object.fromEntries(results.filter((r) => r.ok).map((r) => [r.id, { model, durationMs: r.durationMs, extracted: true }])),
  },
});
console.log(
  `\n${results.filter((r) => r.ok).length}/${results.length} files written to generation/generated/ in ${(total / 1000).toFixed(1)}s`,
);

const failed = results.filter((r) => !r.ok);
if (failed.length) {
  console.error(`\n✖ No test generated for ${failed.length} case(s):`);
  for (const r of failed) {
    const why = r.error ? `LLM call failed: ${r.error.split('\n')[0].slice(0, 200)}` : 'the response had no ```ts code block';
    console.error(`  ${r.id}: ${why}${r.kept ? ' (previous test kept)' : ''}`);
  }
  console.error('  Raw responses: generation/results/raw/<ID>.json');
  if (failed.some((r) => r.error && /\b(401|403)\b/.test(r.error))) console.error('  Check the API key in .env.');
  process.exit(1);
}
