/**
 * Part 3: manual test case (xlsx) -> Playwright test, one LLM call per case.
 * Run: npm run gen   (optionally: npm run gen -- TC-03 TC-07)
 *
 * Output:
 *   generation/generated/<ID>.spec.ts      the extracted ```ts block
 *   generation/results/raw/<ID>.json       raw response, duration, model
 *
 * The model only sees the case and the contract in SYSTEM_PROMPT.
 * expected-generation.json is never read here.
 */
import fs from 'node:fs';
import path from 'node:path';
import { callLLM, llmConfigured } from '../healing/llm';
import { GEN_DIR, MAX_TOKENS, RESULTS_DIR, SYSTEM_PROMPT, caseToPrompt, extractTs, mapLimit, modelName, readCases, writeJson } from './lib';

const OUT_DIR = path.join(GEN_DIR, 'generated');
const RAW_DIR = path.join(RESULTS_DIR, 'raw');

if (!llmConfigured()) {
  console.error('LLM is not configured (.env: ANTHROPIC_API_KEY or OPENAI_API_KEY / OPENAI_BASE_URL)');
  process.exit(1);
}

const only = process.argv.slice(2);
const cases = (await readCases()).filter((c) => !only.length || only.includes(c.id));
fs.mkdirSync(OUT_DIR, { recursive: true });
if (!only.length) {
  // A full regeneration makes earlier repairs meaningless
  fs.rmSync(path.join(GEN_DIR, 'generated-repaired'), { recursive: true, force: true });
  fs.rmSync(path.join(RESULTS_DIR, 'repaired'), { recursive: true, force: true });
  fs.rmSync(path.join(RESULTS_DIR, 'repair-stats.json'), { force: true });
}
const model = modelName();
console.log(`Generating ${cases.length} tests with ${model}...`);

const t0 = Date.now();
const results = await mapLimit(cases, 3, async (c) => {
  const user = caseToPrompt(c);
  const start = Date.now();
  let response = '';
  let error: string | undefined;
  try {
    response = await callLLM(SYSTEM_PROMPT, user, MAX_TOKENS);
  } catch (e) {
    error = (e as Error).message;
  }
  const durationMs = Date.now() - start;
  const code = extractTs(response);
  const file = path.join(OUT_DIR, `${c.id}.spec.ts`);
  if (code) fs.writeFileSync(file, code);
  else if (fs.existsSync(file)) fs.rmSync(file); // don't leave a stale test from a previous run
  writeJson(path.join(RAW_DIR, `${c.id}.json`), { id: c.id, model, durationMs, prompt: user, response, error, extracted: !!code });
  console.log(`${c.id}  ${(durationMs / 1000).toFixed(1)}s  ${error ? `ERROR ${error.slice(0, 120)}` : code ? 'ok' : 'NO ```ts BLOCK'}`);
  return { id: c.id, durationMs, ok: !!code };
});

const total = Date.now() - t0;
writeJson(path.join(RESULTS_DIR, 'generate-stats.json'), {
  model,
  llmCalls: results.length,
  wallClockMs: total,
  sumOfCallsMs: results.reduce((s, r) => s + r.durationMs, 0),
  extracted: results.filter((r) => r.ok).length,
});
console.log(`\n${results.filter((r) => r.ok).length}/${results.length} files written to generation/generated/ in ${(total / 1000).toFixed(1)}s`);
