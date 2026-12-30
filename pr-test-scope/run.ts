/**
 * npm run scope:run -- [--condition s1|s2|all] [--runs 3] [--branch pr-01] [--out dir] [--force | --resume]
 *
 * s1: PR title, diff and test names. s2: the same plus the test code.
 * The model never sees the ground truth, scenarios.json, the branch name or the app's experiment switches.
 * Saves <out>/runs/<condition>/<branch>/<run>/: prompt.md, raw.txt, parsed.json, meta.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { LLMError, acceptsTemperature, buildRequest, callLLM, describeLLM, llmProvider, modelKind, modelName } from '../shared/llm';
import { CONDITIONS, MODULE, branches, buildPrompt, parseAnswer, runDir, type Condition, type RunMeta } from './lib';

const MAX_TOKENS = 2_000;
const { values: opt } = parseArgs({
  options: {
    condition: { type: 'string', default: 'all' }, runs: { type: 'string', default: '3' }, branch: { type: 'string' },
    out: { type: 'string', default: MODULE }, force: { type: 'boolean', default: false }, resume: { type: 'boolean', default: false },
  },
});
const conditions = CONDITIONS.filter((c) => opt.condition === 'all' || c === opt.condition);
const selected = branches.filter((b) => !opt.branch || b === opt.branch);
const runs = Number(opt.runs);
if (!conditions.length || !selected.length || !Number.isInteger(runs) || runs < 1 || (opt.force && opt.resume)) {
  console.error('Usage: npm run scope:run -- [--condition s1|s2|all] [--runs n] [--branch pr-01] [--out dir] [--force | --resume]');
  process.exit(2);
}
const provider = llmProvider();
if (!provider) {
  console.error('No LLM configured. Set LLM_PROVIDER in .env (or LLM_PROVIDER=mock for a dry run).');
  process.exit(2);
}

let temperature = 'n/a (mock)';
if (provider !== 'mock') {
  if (!process.env.LLM_TEMPERATURE?.trim() && acceptsTemperature(provider, modelName())) process.env.LLM_TEMPERATURE = '0.7';
  temperature = process.env.LLM_TEMPERATURE ?? 'not sent';
}

/** Ollama silently cuts a prompt that does not fit its context, so measure the longest prompt first. */
async function checkOllamaContext(c: Condition) {
  if (provider !== 'openai' || !/:11434\b/.test(process.env.OPENAI_BASE_URL ?? '')) return;
  const prompt = selected.map((b) => buildPrompt(c, b)).sort((a, b) => b.user.length - a.user.length)[0];
  const { url, headers, body } = buildRequest({ ...prompt, maxTokens: 1 }, provider);
  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`Ollama ${res.status}: ${await res.text()}`);
  const tokens = ((await res.json()) as any).usage.prompt_tokens as number;
  const ps = (await (await fetch(new URL('/api/ps', url))).json()) as any;
  const context = ps.models?.find((m: any) => m.name === modelName())?.context_length as number | undefined;
  if (!context) throw new Error('Ollama does not report the context of the loaded model');
  console.log(`${c}: longest prompt ${tokens} tokens, context ${context}`);
  if (tokens + MAX_TOKENS > context) throw new Error(`${c} needs ${tokens + MAX_TOKENS} tokens of context. Start Ollama with OLLAMA_CONTEXT_LENGTH=8192.`);
}

const mock = () => JSON.stringify({ affected_features: ['cart'], tests_to_run: [{ id: 'T01', reason: 'mock' }, { id: 'T99', reason: 'made-up id' }], manual_checks: ['Check the order total with express shipping'] });

async function oneRun(c: Condition, branch: string, run: number): Promise<RunMeta> {
  const dir = runDir(opt.out!, c, branch, run);
  const prompt = buildPrompt(c, branch);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'prompt.md'), `# System\n\n${prompt.system}\n\n# User\n\n${prompt.user}\n`);
  const meta: RunMeta = { condition: c, branch, run, llm: describeLLM(), kind: modelKind(), temperature, startedAt: new Date().toISOString(), durationMs: 0, attempts: 0, parsed: false };
  const t0 = Date.now();
  while (!meta.parsed && meta.attempts < 2) {
    meta.attempts++;
    try {
      const raw = await callLLM({ ...prompt, maxTokens: MAX_TOKENS, json: true, mock });
      fs.writeFileSync(path.join(dir, meta.attempts === 1 ? 'raw.txt' : 'raw-attempt-2.txt'), raw);
      fs.writeFileSync(path.join(dir, 'parsed.json'), `${JSON.stringify(parseAnswer(raw), null, 2)}\n`);
      meta.parsed = true;
      delete meta.error;
    } catch (e) {
      if (e instanceof LLMError && e.kind !== 'output') throw e;
      meta.error = `attempt ${meta.attempts}: ${(e as Error).message}`;
    }
  }
  meta.durationMs = Date.now() - t0;
  fs.writeFileSync(path.join(dir, 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);
  return meta;
}

const all = conditions.flatMap((c) => selected.flatMap((b) => Array.from({ length: runs }, (_, i) => ({ c, b, run: i + 1 }))));
const metaFile = (j: (typeof all)[number]) => path.join(runDir(opt.out!, j.c, j.b, j.run), 'meta.json');
const done = all.filter((j) => fs.existsSync(metaFile(j)));
if (done.length && !opt.force && !opt.resume) {
  console.error(`${done.length} run(s) already exist. Pass --resume to do only the missing ones, or --force to redo them.`);
  process.exit(1);
}
if (opt.resume)
  for (const j of done) {
    const { llm } = JSON.parse(fs.readFileSync(metaFile(j), 'utf8')) as RunMeta;
    if (llm !== describeLLM()) throw new Error(`Cannot resume: ${j.c}/${j.b}/${j.run} was made with "${llm}", now "${describeLLM()}"`);
  }
const jobs = opt.resume ? all.filter((j) => !done.includes(j)) : all;
console.log(`${describeLLM()} · ${jobs.length} runs`);
for (const c of conditions) if (jobs.some((j) => j.c === c)) await checkOllamaContext(c);
for (const j of jobs) {
  fs.rmSync(runDir(opt.out!, j.c, j.b, j.run), { recursive: true, force: true });
  const m = await oneRun(j.c, j.b, j.run);
  console.log(`  ${j.c} ${j.b} run ${j.run}: ${m.parsed ? 'ok' : `FAILED ${m.error}`} (${(m.durationMs / 1000).toFixed(1)}s)`);
}
