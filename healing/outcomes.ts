/** Outcome of one healing scenario, shared by heal:evaluate and heal:repeat. */
import fs from 'node:fs';
import type { HealRecord } from './heal';

export type Expected = 'heal' | 'refuse' | 'none';
export type Outcome =
  | 'DOĞRU_ONARIM' // correct heal
  | 'DOĞRU_RED' // correct refusal (by the model or blocked by code)
  | 'YANLIŞ_ONARIM' // wrong heal: healed to the wrong element. Dangerous
  | 'SAHTE_ONARIM' // false heal: healed although the element is really gone. Hides a real bug, the worst case
  | 'KAÇIRILAN_ONARIM' // missed heal: should have healed, did not
  | 'İNCELEME_BEKLİYOR' // needs review: below HEAL_MIN_CONFIDENCE, test failed, suggestion waits for a human
  | 'GEREKSİZ_ÇAĞRI'
  | 'DOĞRU_ATLAMA'
  | 'AI_YANIT_YOK'; // LLM error or HEAL=off: no decision, counted neither right nor wrong

export const OUTCOME_EN: Record<Outcome, string> = {
  DOĞRU_ONARIM: 'correct heal',
  DOĞRU_RED: 'correct refusal',
  YANLIŞ_ONARIM: 'wrong heal',
  SAHTE_ONARIM: 'false heal',
  KAÇIRILAN_ONARIM: 'missed heal',
  İNCELEME_BEKLİYOR: 'needs review',
  GEREKSİZ_ÇAĞRI: 'unneeded call',
  DOĞRU_ATLAMA: 'correctly skipped',
  AI_YANIT_YOK: 'no AI answer',
};

export const ICON: Record<Outcome, string> = {
  DOĞRU_ONARIM: '✅',
  DOĞRU_RED: '✅',
  DOĞRU_ATLAMA: '✅',
  KAÇIRILAN_ONARIM: '➖',
  İNCELEME_BEKLİYOR: '🔎',
  GEREKSİZ_ÇAĞRI: '⚠️',
  YANLIŞ_ONARIM: '❌',
  SAHTE_ONARIM: '🚨',
  AI_YANIT_YOK: '⛔',
};

export function classify(exp: Expected, rec: HealRecord | undefined): Outcome {
  if (!rec) return exp === 'none' ? 'DOĞRU_ATLAMA' : 'KAÇIRILAN_ONARIM';
  if (exp === 'none') return 'GEREKSİZ_ÇAĞRI';
  // No AI decision: a trap must not count as "correct refusal" just because the call failed
  if (rec.status === 'error' || rec.status === 'disabled') return 'AI_YANIT_YOK';
  if (rec.status === 'healed') {
    if (exp === 'refuse') return 'SAHTE_ONARIM';
    return rec.truthMatch ? 'DOĞRU_ONARIM' : 'YANLIŞ_ONARIM';
  }
  if (rec.status === 'needs_review') return 'İNCELEME_BEKLİYOR';
  // refused (model), blocked (code), invalid (selector check)
  return exp === 'refuse' ? 'DOĞRU_RED' : 'KAÇIRILAN_ONARIM';
}

export interface TestResult {
  title: string;
  passed: boolean;
  healedAnnotation: boolean;
  records: HealRecord[];
}

/** Every test in a Playwright JSON report, with its "healing" attachments. */
export function readHealingReport(reportPath: string): TestResult[] {
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  const tests: TestResult[] = [];
  const walk = (suites: any[]) => {
    for (const s of suites ?? []) {
      for (const spec of s.specs ?? []) {
        const t = spec.tests?.[0];
        const r = t?.results?.at(-1);
        const records = (r?.attachments ?? [])
          .filter((a: any) => a.name === 'healing' && a.body)
          .map((a: any) => JSON.parse(Buffer.from(a.body, 'base64').toString('utf8')) as HealRecord);
        const annotations = [...(t?.annotations ?? []), ...(r?.annotations ?? [])];
        tests.push({
          title: spec.title,
          passed: r?.status === 'passed',
          healedAnnotation: annotations.some((a: any) => a.type === 'healed'),
          records,
        });
      }
      walk(s.suites);
    }
  };
  walk(report.suites);
  return tests;
}

export function loadExpected(): Record<string, Expected> {
  const raw = JSON.parse(fs.readFileSync('expected-healing.json', 'utf8'));
  return Object.fromEntries(Object.entries(raw).filter(([k]) => !k.startsWith('_'))) as Record<string, Expected>;
}
