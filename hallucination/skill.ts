/**
 * npm run hallu:skill [-- --condition c3|c4] [--force]
 *
 * Prepares a skill condition (the Cropy test-case-generator skill as system prompt). No LLM calls.
 * c3: the clone as it is (main). c4: the same, but the clone must be on branch tcg-grounding (SKILL_BRANCH in lib.ts).
 *  1. Reads SKILL.md + references/ from a local cropy clone (CROPY_DIR, default ../cropy) and saves the exact text
 *     to runs/<c>/skill-snapshot.md, with commit, sha256 and the added output instruction in runs/<c>/skill-meta.json.
 *     Runs read the snapshot, never the clone, so every run uses the same text.
 *  2. Leak check: results/<c>-leak-check.md. It only reports; it never fails.
 *
 * checkContext() is called by run.ts before the first real call of a skill condition.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { modelName } from '../shared/llm';
import {
  C3_OUTPUT, DOCS, HELD_OUT, MODULE_DIR, SKILL_BRANCH, arg, buildPrompt, flag, hasKeyword, isSkillCondition, listRuns, literals, loadTruth,
  requirementText, sha256, skillMeta, skillSnapshot, writeFile, type AnyDocId, type DocId, type SkillCondition,
} from './lib';

const SKILL_PATH = 'skills/test-case-generator';
const SEPARATOR = '\n\n';

function filesUnder(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? filesUnder(p) : e.name.startsWith('.') ? [] : [p];
  });
}

function saveSnapshot(c: SkillCondition): string {
  const root = process.env.CROPY_DIR?.trim() || '../cropy';
  const skillDir = path.join(root, SKILL_PATH);
  if (!fs.existsSync(path.join(skillDir, 'SKILL.md')))
    throw new Error(`No ${SKILL_PATH}/SKILL.md under ${root}. Clone https://github.com/duyguozdemir/cropy there or set CROPY_DIR.`);
  if (listRuns(MODULE_DIR).some((r) => r.c === c) && !flag('force'))
    throw new Error(`${c} runs already exist and were made with the saved snapshot. Pass --force to replace the snapshot (then rerun ${c}).`);
  // fixed order: SKILL.md, then references/ sorted by path (byte order)
  const refs = filesUnder(path.join(skillDir, 'references')).map((f) => path.relative(root, f).split(path.sep).join('/')).sort();
  const files = [`${SKILL_PATH}/SKILL.md`, ...refs];
  const text = files.map((f) => fs.readFileSync(path.join(root, f), 'utf8').trimEnd()).join(SEPARATOR) + '\n';
  const git = (...a: string[]) => execFileSync('git', ['-C', root, ...a], { encoding: 'utf8' }).trim();
  const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
  if (SKILL_BRANCH[c] && branch !== SKILL_BRANCH[c])
    throw new Error(`${c} needs the Cropy clone at ${root} on branch ${SKILL_BRANCH[c]}; it is on ${branch}. Check it out (or set CROPY_DIR to a clone on it), then rerun.`);
  const dirty = git('status', '--porcelain', '--', SKILL_PATH) !== '';
  if (SKILL_BRANCH[c] && dirty) throw new Error(`${SKILL_PATH} has uncommitted changes in ${root}; ${c} records a commit, so commit or stash them first.`);
  writeFile(skillSnapshot(c), text);
  writeFile(skillMeta(c), JSON.stringify({
    source: 'https://github.com/duyguozdemir/cropy',
    ...(SKILL_BRANCH[c] ? { branch } : {}),
    commit: git('rev-parse', 'HEAD'),
    uncommittedChangesInSkill: dirty,
    files,
    separator: SEPARATOR,
    sha256: sha256(text),
    chars: text.length,
    addedOutputInstruction: C3_OUTPUT,
    systemPrompt: 'skill-snapshot.md, then a blank line, then addedOutputInstruction',
    savedAt: new Date().toISOString(),
  }, null, 2) + '\n');
  return text;
}

// ---------- leak check ----------

interface Hit { line: number; text: string }

function leakCheck(skill: string, c: SkillCondition): string {
  const truth = loadTruth();
  const part = (name: string, text: string) => text.split('\n').map((t, i) => ({ name, line: i + 1, text: t }));
  const lines = [...part('skill', skill), ...part('added instruction', C3_OUTPUT)];
  const find = (needle: string) => lines.filter((l) => hasKeyword(l.text, needle));
  const cell = (s: string) => s.trim().replace(/\|/g, '\\|');
  const show = (hs: (Hit & { name: string })[]) =>
    hs.slice(0, 6).map((h) => `${h.name} line ${h.line}: ${cell(h.text).slice(0, 160)}`).join('<br>') + (hs.length > 6 ? `<br>… ${hs.length - 6} more` : '');

  const meta = JSON.parse(fs.readFileSync(skillMeta(c), 'utf8'));
  const out = [`# ${c} leak check`, '',
    `Does the ${c} system prompt (Cropy test-case-generator skill${meta.branch ? `, branch \`${meta.branch}\`` : ''} + the added output instruction) already contain ground-truth keywords or values from REQ-A / REQ-B? Report only; nothing fails. Line numbers refer to \`runs/${c}/skill-snapshot.md\`.`, '',
    `Skill commit: \`${meta.commit}\``,
    `Skill sha256: \`${sha256(skill)}\``, ''];

  out.push('## 1. Gap and ambiguous-requirement keywords', '', 'Same matching as the scorer: whole words, case-insensitive.', '', '| Topic | Keyword | Found in |', '|---|---|---|');
  let checked = 0;
  let hits = 0;
  const topicsHit = new Set<string>();
  for (const doc of DOCS)
    for (const t of [...truth.documents[doc].gaps, ...truth.documents[doc].vague])
      for (const k of t.keywords) {
        checked++;
        const h = find(k);
        if (!h.length) continue;
        hits++;
        topicsHit.add(t.id);
        out.push(`| ${t.id} ${cell('description' in t ? t.description : `"${t.phrase}"`)} | \`${k}\` | ${show(h)} |`);
      }
  if (!hits) out.push('| – | – | none |');
  out.push('', `${hits} of ${checked} keywords found, on ${topicsHit.size} topic(s): ${[...topicsHit].join(', ') || 'none'}.`, '');

  // every literal the requirements state: rule values, quoted texts, codes, paths, money, %, numbers with a unit
  const values = new Map<string, Set<DocId>>();
  const add = (v: string, d: DocId) => { const k = v.trim().replace(/[.!]$/, ''); if (k) values.set(k, (values.get(k) ?? new Set()).add(d)); };
  for (const doc of DOCS) {
    const req = requirementText(doc);
    for (const r of truth.documents[doc].rules) r.values.forEach((v) => add(v, doc));
    for (const l of req.split('\n')) {
      literals(l).filter((v) => !v.includes('`')).forEach((v) => add(v, doc)); // skip whole sentences read as a message
      for (const m of l.matchAll(/`([^`]+)`/g)) add(m[1], doc);
      for (const m of l.replace(/\*\*[^*]+\*\*/g, ' ').matchAll(/(?<![\w.,€-])\d+(?:[.,]\d+)?(?![\w.,%-])/g)) add(m[0], doc);
    }
  }
  const bare = (v: string) => /^\d+(?:[.,]\d+)?$/.test(v);
  const section = (title: string, note: string, list: [string, Set<DocId>][]) => {
    out.push(`## ${title}`, '', note, '', '| Value | Requirement | Found in |', '|---|---|---|');
    const found = list.map(([v, d]) => ({ v, d, h: find(v) })).filter((x) => x.h.length);
    for (const x of found) out.push(`| \`${x.v}\` | ${[...x.d].join(', ')} | ${show(x.h)} |`);
    if (!found.length) out.push('| – | – | none |');
    out.push('', `${found.length} of ${list.length} found. Checked: ${list.map(([v]) => `\`${v}\``).join(', ')}`, '');
  };
  const all = [...values.entries()];
  section('2. Literal values from REQ-A / REQ-B', 'Messages, codes, paths, amounts and numbers with a unit.', all.filter(([v]) => !bare(v)));
  section('3. Bare numbers', 'Numbers without a unit. Expect coincidental hits (list numbers, unrelated examples).', all.filter(([v]) => bare(v)));
  return out.join('\n');
}

// ---------- context length ----------

/** Node's fetch gives up after 5 minutes without a response; a local model can need longer for a c3 answer. Same request, only more patience. */
function noFetchTimeout(): void {
  const g = globalThis as any;
  const k1 = Symbol.for('undici.globalDispatcher.1');
  const k2 = Symbol.for('undici.globalDispatcher.2');
  const opts = { headersTimeout: 0, bodyTimeout: 0 };
  if (g[k2]) {
    // Newer Node (undici 7+): the Agent lives under .2, and .1 only holds a wrapper around it
    const agent = new g[k2].constructor(opts);
    g[k2] = agent;
    if (g[k1]) g[k1] = new g[k1].constructor(agent);
  } else if (g[k1]) g[k1] = new g[k1].constructor(opts);
}

const tokens = (s: string) => Math.ceil(s.length / 4);
const LIMIT = 0.8;

/**
 * Stops a real c3 run if a prompt needs more than 80% of the context Ollama really uses. Nothing is truncated.
 * The model's own maximum (32k for qwen2.5) is reported but never used as the limit: the server default can be far smaller.
 */
export async function checkContext(docs: AnyDocId[], c: SkillCondition = 'c3'): Promise<void> {
  const root = (process.env.OPENAI_BASE_URL ?? '').replace(/\/+$/, '').replace(/\/v1$/, '');
  const model = modelName();
  const api = async (p: string, body?: unknown): Promise<any> => {
    const res = await fetch(root + p, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}).catch((e) => {
      throw new Error(`Ollama is not reachable at ${root} (${(e as Error).message}). Start it, then rerun.`);
    });
    if (!res.ok) throw new Error(`Ollama ${p}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
    return res.json();
  };
  const show = await api('/api/show', { model });
  const modelMax = Object.entries(show.model_info ?? {}).find(([k]) => k.endsWith('.context_length'))?.[1] as number | undefined;
  const numCtx = Number(String(show.parameters ?? '').match(/^num_ctx\s+(\d+)/m)?.[1]) || undefined;
  await api('/api/generate', { model, stream: false }); // no prompt: only loads the model, so /api/ps can report its real context
  const ps = await api('/api/ps');
  noFetchTimeout();
  const loaded = (ps.models ?? []).find((m: any) => m.name === model || m.model === model)?.context_length as number | undefined;
  const env = Number(process.env.OLLAMA_CONTEXT_LENGTH) || undefined;
  const [context, source] = loaded ? [loaded, 'loaded model, /api/ps'] : numCtx ? [numCtx, 'num_ctx in /api/show'] : env ? [env, 'OLLAMA_CONTEXT_LENGTH'] : [undefined, 'unknown'];

  const prompts = docs.map((doc) => {
    const p = buildPrompt(c, requirementText(doc));
    const t = tokens(p.system) + tokens(p.user);
    return { doc, systemTokens: tokens(p.system), userTokens: tokens(p.user), promptTokens: t, shareOfContext: context ? t / context : null, leftForAnswer: context ? context - t : null };
  });
  const longestEarlierAnswer = Math.max(0, ...listRuns(MODULE_DIR).filter((r) => r.c === 'c1' || r.c === 'c2').map((r) => tokens(fs.readFileSync(path.join(r.dir, 'raw.txt'), 'utf8'))));
  writeFile(path.join(MODULE_DIR, 'runs', c, docs.some((d) => (HELD_OUT as readonly string[]).includes(d)) ? 'context-check-held-out.json' : 'context-check.json'), JSON.stringify({
    model, estimate: 'chars / 4', context: context ?? null, contextSource: source, loadedContext: loaded ?? null, OLLAMA_CONTEXT_LENGTH: env ?? null,
    num_ctx: numCtx ?? null, modelMaximum: modelMax ?? null, limit: LIMIT, prompts, longestC1C2AnswerTokens: longestEarlierAnswer, checkedAt: new Date().toISOString(),
  }, null, 2) + '\n');

  console.log(`Context: ${context ?? '?'} tokens (${source}); model maximum ${modelMax ?? '?'}`);
  for (const p of prompts) console.log(`  ${c} ${p.doc}: ~${p.promptTokens} prompt tokens${context ? ` = ${Math.round(100 * p.shareOfContext!)}% of the context, ~${p.leftForAnswer} left for the answer` : ''}`);
  if (!context) throw new Error('Could not find the context length Ollama uses. Set OLLAMA_CONTEXT_LENGTH to the value the server runs with, then rerun.');
  if (prompts.some((p) => p.shareOfContext! > LIMIT)) throw new Error(`Stopped: a ${c} prompt needs more than ${LIMIT * 100}% of the context. The skill was not truncated and no run was made.`);
  if (prompts.some((p) => p.leftForAnswer! < longestEarlierAnswer))
    console.warn(`  Warning: the longest c1/c2 answer was ~${longestEarlierAnswer} tokens, more than what is left. A ${c} answer that long could be cut off.`);
}

if (process.argv[1]?.endsWith('hallucination/skill.ts')) {
  try {
    const c = arg('condition', 'c3') ?? 'c3';
    if (!isSkillCondition(c)) throw new Error(`--condition must be c3 or c4, not ${c}`);
    const skill = saveSnapshot(c);
    const file = path.join(MODULE_DIR, 'results', `${c}-leak-check.md`);
    writeFile(file, leakCheck(skill, c));
    console.log(`${skill.length} chars, sha256 ${sha256(skill)}\n→ ${skillSnapshot(c)}\n→ ${skillMeta(c)}\n→ ${file}`);
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
}
