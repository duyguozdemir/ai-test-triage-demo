/**
 * Part 3, step 6: one repair attempt.
 * For every generated test that fails with standard_user, send the case, the code and the
 * error back to the LLM once. The fixed file goes to generation/generated-repaired/<ID>.spec.ts.
 * Run: npm run gen:repair [-- --file cases.xlsx] [IDs]   (then runs the repaired tests; gen:evaluate picks them up)
 *
 * expected-generation.json is never read here; the only feedback is the standard_user error,
 * which is exactly what a developer would see.
 */
import { spawnSync } from 'node:child_process';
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
  readRun,
  selectCases,
  writeJson,
} from './lib';

const SRC_DIR = path.join(GEN_DIR, 'generated');
const OUT_DIR = path.join(GEN_DIR, 'generated-repaired');
const RAW_DIR = path.join(RESULTS_DIR, 'repaired', 'raw');
const STD_RUN = path.join(RESULTS_DIR, 'run-standard.json');

if (!llmConfigured()) {
  console.error('LLM is not configured (.env: ANTHROPIC_API_KEY or OPENAI_API_KEY / OPENAI_BASE_URL)');
  process.exit(1);
}
if (!fs.existsSync(STD_RUN)) {
  console.error('generation/results/run-standard.json not found. Run npm run gen:run first.');
  process.exit(1);
}

const { file, map, ids } = parseArgs();
const run = readRun(STD_RUN);
const cases = selectCases(await readCases(file, map), ids);
const failing = cases.filter((c) => {
  const r = run.get(fileId(c.id));
  // A file that never produced a test result (e.g. no code extracted) has nothing to repair
  return r && r.status !== 'passed' && fs.existsSync(path.join(SRC_DIR, `${fileId(c.id)}.spec.ts`));
});

// Start clean for these cases so a test that now passes is not evaluated with an old repair
fs.mkdirSync(OUT_DIR, { recursive: true });
for (const c of cases) fs.rmSync(path.join(OUT_DIR, `${fileId(c.id)}.spec.ts`), { force: true });

const REPAIR_INSTRUCTIONS = `The test below was generated from the manual test case and fails when run with SAUCE_USER=standard_user.
Fix the test so it runs correctly and still verifies the expected result of the case. Follow the same contract.`;

const t0 = Date.now();
const results = await mapLimit(failing, 3, async (c) => {
  const code = fs.readFileSync(path.join(SRC_DIR, `${fileId(c.id)}.spec.ts`), 'utf8');
  const error = (run.get(fileId(c.id))?.error ?? '').split('\n').slice(0, 40).join('\n');
  const user = `${REPAIR_INSTRUCTIONS}\n\n## Manual test case\n${caseToPrompt(c)}\n\n## Current test\n\`\`\`ts\n${code}\`\`\`\n\n## Error (standard_user)\n\`\`\`\n${error}\n\`\`\``;
  const start = Date.now();
  let response = '';
  let callError: string | undefined;
  try {
    response = await callLLM({ system: SYSTEM_PROMPT, user, maxTokens: MAX_TOKENS, mock: mockGenerationModel });
  } catch (e) {
    callError = (e as Error).message;
  }
  const durationMs = Date.now() - start;
  const fixed = extractTs(response);
  if (fixed) fs.writeFileSync(path.join(OUT_DIR, `${fileId(c.id)}.spec.ts`), fixed);
  writeJson(path.join(RAW_DIR, `${fileId(c.id)}.json`), {
    id: c.id,
    model: modelName(),
    durationMs,
    prompt: user,
    response,
    error: callError,
    extracted: !!fixed,
  });
  console.log(
    `${c.id}  ${(durationMs / 1000).toFixed(1)}s  ${callError ? `ERROR ${callError.slice(0, 120)}` : fixed ? 'repaired' : 'NO ```ts BLOCK'}`,
  );
  return { id: c.id, durationMs, ok: !!fixed };
});

writeJson(path.join(RESULTS_DIR, 'repair-stats.json'), {
  model: modelName(),
  llmCalls: results.length,
  wallClockMs: Date.now() - t0,
  sumOfCallsMs: results.reduce((s, r) => s + r.durationMs, 0),
  repaired: results.map((r) => r.id),
});
console.log(`\n${failing.length} failing test(s) sent for repair → generation/generated-repaired/`);

// Run the repaired tests with the same spreadsheet / IDs
spawnSync('npx', ['tsx', path.join(GEN_DIR, 'run.ts'), '--repaired-only', ...process.argv.slice(2)], { stdio: 'inherit' });
