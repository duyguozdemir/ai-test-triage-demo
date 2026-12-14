/**
 * Scripted fake model for the healing demo (LLM_PROVIDER=mock). No network, no API key.
 *
 * It does NOT reason. For each scenario (keyed by the old selector) it draws one answer from
 * healing/mock-responses.json with a seeded RNG, then looks up that element's candidate index
 * in the prompt. The weights are invented: they reproduce the failure a reader reported (traps
 * "healed" to a look-alike button) so the safeguards and reports can be exercised in CI.
 * Numbers from a mock run show that the code paths work, not how good any model is.
 *
 * HEAL_MOCK_SEED (set per run by heal:repeat) makes a run reproducible.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { LLMRequest } from '../shared/llm';

interface MockAnswer {
  weight: number;
  /** Which candidate the "model" picks: matched against the candidate's text / dataTest / context. */
  pick?: { text?: string; dataTest?: string; context?: string };
  found: boolean;
  selector?: string;
  target_action: string;
  candidate_action?: string | null;
  same_action?: boolean;
  confidence: number;
  reason: string;
}

const FILE = path.join(path.dirname(new URL(import.meta.url).pathname), 'mock-responses.json');
let table: Record<string, MockAnswer[]> | null = null;

function rng(seed: number) {
  // mulberry32
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

export function mockHealModel(req: LLMRequest): string {
  table ??= JSON.parse(fs.readFileSync(FILE, 'utf8')) as Record<string, MockAnswer[]>;
  const oldSelector = req.user.match(/^Eski selector: (.*)$/m)?.[1]?.trim() ?? '';
  const answers = table[oldSelector];
  if (!answers) return JSON.stringify({ found: false, index: null, selector: null, confidence: 0.5, reason: 'mock: senaryo tanımsız' });

  const seed = hash(`${process.env.HEAL_MOCK_SEED ?? '0'}|${oldSelector}`);
  const r = rng(seed)() * answers.reduce((a, x) => a + x.weight, 0);
  let acc = 0;
  const a = answers.find((x) => (acc += x.weight) >= r) ?? answers[answers.length - 1];

  let index: number | null = null;
  if (a.found && a.pick) {
    const candidates = req.user
      .split('\n')
      .filter((l) => l.startsWith('{"i":'))
      .map((l) => JSON.parse(l) as { i: number; text?: string; dataTest?: string; context?: string });
    const hit = candidates.find(
      (c) =>
        (!a.pick!.text || c.text === a.pick!.text) &&
        (!a.pick!.dataTest || c.dataTest === a.pick!.dataTest) &&
        (!a.pick!.context || (c.context ?? '').includes(a.pick!.context)),
    );
    index = hit?.i ?? null;
  }
  return JSON.stringify({
    found: a.found,
    index,
    selector: a.selector ?? null,
    target_action: a.target_action,
    candidate_action: a.candidate_action ?? null,
    same_action: a.same_action ?? false,
    confidence: a.confidence,
    reason: `mock: ${a.reason}`,
  });
}
