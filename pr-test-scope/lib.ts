/** Shared by scope:run and scope:score: test ids, prompts, answer parsing. */
import fs from 'node:fs';
import path from 'node:path';

export const MODULE = import.meta.dirname;
export const CONDITIONS = ['s1', 's2'] as const;
export type Condition = (typeof CONDITIONS)[number];

export interface TruthScenario { branch: string; title: string; kind: string; files: string[]; mustRun: string[]; reasonable: string[] }
export const truth = JSON.parse(fs.readFileSync(path.join(MODULE, 'ground-truth.json'), 'utf8')) as { base: string; tests: string[]; scenarios: TruthScenario[] };
/** T01.. in alphabetical order of file and title, so the order says nothing about the answer */
export const testIds = new Map(truth.tests.map((t, i) => [`T${String(i + 1).padStart(2, '0')}`, t]));
export const branches = truth.scenarios.map((s) => s.branch);

export interface Answer { affected_features: string[]; tests_to_run: { id: string; reason: string }[]; manual_checks: string[] }
export interface RunMeta { condition: Condition; branch: string; run: number; llm: string; kind: string; temperature: string; startedAt: string; durationMs: number; attempts: number; parsed: boolean; error?: string }

export const runDir = (base: string, c: Condition, branch: string, run: number) => path.join(base, 'runs', c, branch, String(run));

const SYSTEM = `You are a QA engineer. You receive a pull request for a small web shop (Node server in server.js, pages in public/, shared browser code in public/app.js) and the list of its existing Playwright tests.
Decide what to test before the pull request is merged.

Answer with one JSON object and nothing else:
{
  "affected_features": ["feature the change affects", ...],
  "tests_to_run": [{"id": "T00", "reason": "why this test is needed for this change"}, ...],
  "manual_checks": ["one concrete check a person should do", ...]
}

- tests_to_run: only tests that this change could affect. Use only ids from the list. An empty list is allowed.
- manual_checks: only what the listed tests do not check. An empty list is allowed.`;

/** The test code with each id in a comment above its test. Helpers and imports stay, so the model sees how tests set up their data. */
function testCode(): string {
  const byTitle = new Map([...testIds].map(([id, t]) => [t, id]));
  return fs.readdirSync(path.join(MODULE, 'tests')).sort().map((f) => {
    const src = fs.readFileSync(path.join(MODULE, 'tests', f), 'utf8').trim();
    const marked = src.replace(/^test\('(.+?)',/gm, (line, title) => {
      const id = byTitle.get(`${f} › ${title}`);
      if (!id) throw new Error(`${f}: "${title}" is not in ground-truth.json; run npm run scope:truth again`);
      return `// ${id}\n${line}`;
    });
    return `--- ${f}\n${marked}`;
  }).join('\n\n');
}

export function buildPrompt(c: Condition, branch: string): { system: string; user: string } {
  const s = truth.scenarios.find((x) => x.branch === branch)!;
  const diff = fs.readFileSync(path.join(MODULE, 'diffs', `${branch}.diff`), 'utf8').trim();
  const list = [...testIds].map(([id, t]) => `${id} ${t}`).join('\n');
  const user = [`# Pull request\n\nTitle: ${s.title}\n\n\`\`\`diff\n${diff}\n\`\`\``, `# Existing tests\n\n${list}`];
  if (c === 's2') user.push(`# Test code\n\n\`\`\`ts\n${testCode()}\n\`\`\``);
  return { system: SYSTEM, user: user.join('\n\n') };
}

const text = (v: unknown): string => (typeof v === 'string' ? v : v && typeof v === 'object' ? Object.values(v).filter((x) => typeof x === 'string').join(': ') : String(v ?? ''));

export function parseAnswer(raw: string): Answer {
  const from = raw.indexOf('{');
  const to = raw.lastIndexOf('}');
  if (from < 0 || to < from) throw new Error('no JSON object');
  const data = JSON.parse(raw.slice(from, to + 1));
  for (const k of ['affected_features', 'tests_to_run', 'manual_checks']) if (!Array.isArray(data[k])) throw new Error(`"${k}" is not a list`);
  return {
    affected_features: data.affected_features.map(text),
    tests_to_run: data.tests_to_run.map((t: any) => (typeof t === 'string' ? { id: t.trim(), reason: '' } : { id: String(t?.id ?? '').trim(), reason: text(t?.reason) })),
    manual_checks: data.manual_checks.map(text),
  };
}

/** "T01", "T01 cart.spec.ts › ..." -> the test; undefined if the model made the id up */
export const resolveTest = (id: string) => testIds.get(/^T\d+/.exec(id)?.[0] ?? '');
