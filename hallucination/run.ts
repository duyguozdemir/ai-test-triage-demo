/**
 * npm run hallu:run -- --condition <c1|c2|c3|c4|all> --runs 3 [--doc <REQ-x> | --held-out] [--out hallucination] [--force | --resume]
 *
 * Sends each requirement document to the LLM and saves every run under <out>/runs/<condition>/<REQ>/<run>/:
 * prompt.md, raw.txt (raw-attempt-1.txt if a retry was needed), parsed.json, meta.json.
 * The model gets only the requirement text and the instructions in lib.ts buildPrompt(). Nothing else from this repo.
 * Default documents: REQ-A and REQ-B; --held-out: REQ-C and REQ-D.
 * --force redoes every selected run; --resume keeps the finished ones and only does the missing or interrupted ones.
 * c3 and c4 also get a saved Cropy skill (npm run hallu:skill) as system prompt; see checkSkill() for their extra checks.
 */
import fs from 'node:fs';
import path from 'node:path';
import { LLMError, acceptsTemperature, callLLM, describeLLM, isMock, llmProvider, modelKind, modelName } from '../shared/llm';
import { CONDITIONS, DOCS, HELD_OUT, MODULE_DIR, arg, buildPrompt, flag, isSkillCondition, listRuns, parseAnswer, requirementText, runDir, writeFile, type Condition, type AnyDocId, type RunMeta, type SkillCondition } from './lib';
import { mockModel } from './mock-model';
import { checkContext } from './skill';

const DEFAULT_TEMPERATURE = '0.7';

/** Temperature 0.7 unless .env sets LLM_TEMPERATURE; not sent to models that reject it. Returns the header text. */
function setTemperature(): string {
  const provider = llmProvider();
  if (provider === 'mock' || !provider) return 'n/a (mock)';
  const set = process.env.LLM_TEMPERATURE?.trim();
  if (set) return set.toLowerCase() === 'none' ? 'not sent (LLM_TEMPERATURE=none)' : `${set} (from .env)`;
  if (acceptsTemperature(provider, modelName(provider))) {
    process.env.LLM_TEMPERATURE = DEFAULT_TEMPERATURE;
    return `${DEFAULT_TEMPERATURE} (module default)`;
  }
  return `not sent (${modelName(provider)} does not accept temperature; runs differ through its default sampling)`;
}

/** Before any c3/c4 call: the snapshot is intact, the model and temperature are those of every other condition's runs, and the prompt fits the context. */
async function checkSkill(c: SkillCondition, docs: AnyDocId[]): Promise<void> {
  buildPrompt(c, '');
  if (isMock()) return;
  const others = listRuns(MODULE_DIR).filter((r) => r.c !== c);
  const earlier = [...new Set(others.map((r) => (JSON.parse(fs.readFileSync(path.join(r.dir, 'meta.json'), 'utf8')) as RunMeta).llm))];
  const names = [...new Set(others.map((r) => r.c))].join('/') || 'other conditions';
  if (earlier.length !== 1 || earlier[0] !== describeLLM())
    throw new Error(`${c} must use the same model and temperature as ${names}.\n  ${names} meta.json: ${earlier.join(' | ') || 'no runs'}\n  now: ${describeLLM()}`);
  await checkContext(docs, c);
}

async function oneRun(base: string, c: Condition, doc: AnyDocId, run: number, temperature: string): Promise<RunMeta> {
  const dir = runDir(base, c, doc, run);
  const prompt = buildPrompt(c, requirementText(doc));
  writeFile(path.join(dir, 'prompt.md'), `# System\n\n${prompt.system}\n\n# User\n\n${prompt.user}`);
  const meta: RunMeta = {
    condition: c, doc, run, model: modelName(), llm: describeLLM(), kind: modelKind(), temperature,
    startedAt: new Date().toISOString(), durationMs: 0, attempts: 0, invalidJsonAttempts: 0, parsed: false,
  };
  const t0 = Date.now();
  for (let attempt = 1; attempt <= 2; attempt++) {
    meta.attempts = attempt;
    let raw: string;
    try {
      raw = await callLLM({ system: prompt.system, user: prompt.user, maxTokens: 16_000, mock: mockModel });
    } catch (e) {
      if (e instanceof LLMError && e.kind === 'config') throw e;
      meta.error = (e as Error).message;
      break;
    }
    try {
      const parsed = parseAnswer(c, raw);
      writeFile(path.join(dir, 'raw.txt'), raw);
      writeFile(path.join(dir, 'parsed.json'), JSON.stringify(parsed, null, 2));
      meta.parsed = true;
      delete meta.error;
      break;
    } catch (e) {
      meta.invalidJsonAttempts++;
      meta.error = `invalid JSON on attempt ${attempt}: ${(e as Error).message}`;
      writeFile(path.join(dir, attempt === 1 ? 'raw-attempt-1.txt' : 'raw.txt'), raw);
    }
  }
  meta.durationMs = Date.now() - t0;
  writeFile(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 2));
  return meta;
}

/** A run is finished when the model answered and meta.json was written, even if the answer was invalid JSON (that is a result). */
const isFinished = (dir: string) => ['meta.json', 'raw.txt'].every((f) => fs.existsSync(path.join(dir, f)));

export async function runAll(opts: { base: string; conditions: Condition[]; docs: AnyDocId[]; runs: number; force: boolean; resume?: boolean }): Promise<RunMeta[]> {
  const temperature = setTemperature();
  if (opts.force && opts.resume) throw new Error('Pass either --force or --resume, not both.');
  const all = opts.conditions.flatMap((c) => opts.docs.flatMap((doc) => Array.from({ length: opts.runs }, (_, i) => ({ c, doc, run: i + 1 }))));
  const finished = opts.resume ? all.filter((j) => isFinished(runDir(opts.base, j.c, j.doc, j.run))) : [];
  const jobs = all.filter((j) => !finished.includes(j));
  if (opts.resume) {
    console.log(`Resume: ${finished.length} finished run(s) kept, ${jobs.length} to do`);
    if (!jobs.length) return [];
    // a condition must not mix models or temperatures
    for (const j of finished) {
      const m = JSON.parse(fs.readFileSync(path.join(runDir(opts.base, j.c, j.doc, j.run), 'meta.json'), 'utf8')) as RunMeta;
      if (jobs.some((x) => x.c === j.c) && m.llm !== describeLLM())
        throw new Error(`Cannot resume ${j.c}: ${j.doc} run ${j.run} was made with another model or temperature.
  then: ${m.llm}
  now:  ${describeLLM()}`);
    }
  }
  const existing = jobs.filter((j) => fs.existsSync(runDir(opts.base, j.c, j.doc, j.run)));
  if (existing.length && !opts.force && !opts.resume)
    throw new Error(`${existing.length} run folder(s) already exist (e.g. ${runDir(opts.base, existing[0].c, existing[0].doc, existing[0].run)}). Pass --resume to do only the unfinished runs, or --force to overwrite.`);
  for (const c of opts.conditions.filter(isSkillCondition).filter((x) => jobs.some((j) => j.c === x))) await checkSkill(c, opts.docs);
  for (const j of existing) fs.rmSync(runDir(opts.base, j.c, j.doc, j.run), { recursive: true, force: true });

  console.log(`${describeLLM()} · temperature ${temperature} · ${jobs.length} runs (up to ${jobs.length * 2} calls with JSON retries)`);
  const metas: RunMeta[] = [];
  for (const j of jobs) {
    const m = await oneRun(opts.base, j.c, j.doc, j.run, temperature);
    metas.push(m);
    const status = m.parsed ? `ok${m.invalidJsonAttempts ? ' after retry' : ''}` : `FAILED: ${m.error}`;
    console.log(`  ${j.c} ${j.doc} run ${j.run}: ${status} (${(m.durationMs / 1000).toFixed(1)} s)`);
  }
  return metas;
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('hallucination/run.ts')) {
  const cond = arg('condition', 'all')!;
  const conditions = cond === 'all' ? [...CONDITIONS] : CONDITIONS.filter((c) => c === cond);
  const docArg = arg('doc');
  const docs = docArg ? [...DOCS, ...HELD_OUT].filter((d) => d === docArg) : flag('held-out') ? [...HELD_OUT] : [...DOCS];
  const runs = Number(arg('runs', '3'));
  if (!conditions.length || !docs.length || !Number.isInteger(runs) || runs < 1) {
    console.error('Usage: npm run hallu:run -- --condition <c1|c2|c3|c4|all> --runs <n> [--doc <REQ-x> | --held-out] [--out dir] [--force | --resume]');
    process.exit(2);
  }
  if (!llmProvider()) {
    console.error('No LLM configured. Set LLM_PROVIDER in .env (or LLM_PROVIDER=mock for a dry run).');
    process.exit(2);
  }
  if (!isMock()) console.log('Real model: every run is one LLM call (two if the JSON is invalid).');
  runAll({ base: arg('out', MODULE_DIR)!, conditions, docs, runs, force: flag('force'), resume: flag('resume') }).catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
}
