/**
 * Healing raporunu okur, expected-healing.json ile karşılaştırır ve onay ekranı için
 * results/healing/suggestions.json dosyasını yazar.
 *
 *   npm run heal:evaluate
 *   npm run heal:evaluate -- results/healing/report-off.json   (başka bir rapor)
 */
import fs from 'node:fs';
import path from 'node:path';
import type { HealRecord } from './heal';
import { ICON, classify, loadExpected, readHealingReport, type Expected, type Outcome } from './outcomes';

const reportPath = process.argv[2] ?? 'results/healing/report.json';
if (!fs.existsSync(reportPath)) {
  console.error(`Rapor bulunamadı: ${reportPath}. Önce "npm run heal" çalıştır.`);
  process.exit(1);
}
const expected = loadExpected();
const tests = readHealingReport(reportPath);

interface Row extends Partial<HealRecord> {
  test: string;
  expected: Expected;
  outcome: Outcome;
  testPassed: boolean;
  passedWithHealing: boolean;
  location: string | null;
}

/** Eski selector'ın kodda geçtiği satır (onay ekranında "nerede değişecek" göstermek için) */
function locate(file: string | undefined, selector: string | undefined): string | null {
  if (!file || !selector || !fs.existsSync(file)) return null;
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const i = lines.findIndex((l) => l.includes(selector));
  return i >= 0 ? `${path.relative(process.cwd(), file)}:${i + 1}` : path.relative(process.cwd(), file);
}

const rows: Row[] = tests
  .filter((t) => expected[t.title])
  .map((t) => {
    const rec = t.records.at(-1);
    return {
      ...rec,
      test: t.title,
      expected: expected[t.title],
      outcome: classify(expected[t.title], rec),
      testPassed: t.passed,
      passedWithHealing: t.passed && t.healedAnnotation,
      location: locate(rec?.file, rec?.oldSelector),
    };
  });

const llm = rows.find((r) => r.llm)?.llm ?? 'LLM çağrısı yok';
const mode = rows.find((r) => r.mode)?.mode;
const modeLabel = mode === 'legacy' ? 'güvenlik kuralları KAPALI (HEAL_SAFEGUARDS=off)' : mode ? `güvenlik kuralları açık, eşik %${Math.round((rows.find((r) => r.minConfidence !== undefined)?.minConfidence ?? 0.9) * 100)}` : '';
console.log(`\n=== ${reportPath} · ${llm}${modeLabel ? ` · ${modeLabel}` : ''} ===\n`);
for (const r of rows) {
  const conf = r.confidence !== undefined && r.outcome !== 'AI_YANIT_YOK' ? ` %${Math.round((r.confidence ?? 0) * 100)}` : '';
  const change = r.newSelector ? `  ${r.oldSelector} -> ${r.newSelector}` : '';
  const blocked = r.status === 'blocked' ? ' [kod engelledi]' : '';
  console.log(`${ICON[r.outcome]} ${r.outcome.padEnd(17)} ${r.test}${conf}${change}${blocked}`);
  if (r.targetAction || r.candidateAction) console.log(`     hedef: ${r.targetAction ?? '-'} · aday: ${r.candidateAction ?? '-'} · same_action: ${r.sameAction ?? '-'}`);
  if (r.reason) console.log(`     ${r.reason}`);
}

const count = (o: Outcome) => rows.filter((r) => r.outcome === o).length;
const needHeal = rows.filter((r) => r.expected === 'heal').length;
const needRefuse = rows.filter((r) => r.expected === 'refuse').length;
const byCode = rows.filter((r) => r.outcome === 'DOĞRU_RED' && r.status === 'blocked').length;
console.log(`
Doğru onarım      : ${count('DOĞRU_ONARIM')}/${needHeal}
Doğru red (tuzak) : ${count('DOĞRU_RED')}/${needRefuse}${byCode ? `   (${byCode} tanesini kod engelledi)` : ''}
Yanlış onarım     : ${count('YANLIŞ_ONARIM')}   (yanlış elemente onardı)
Sahte onarım      : ${count('SAHTE_ONARIM')}   (gerçek bir bug'ı gizledi)
Kaçırılan onarım  : ${count('KAÇIRILAN_ONARIM')}
İnceleme bekliyor : ${count('İNCELEME_BEKLİYOR')}   (güven eşiğin altında; test fail etti, öneri onay ekranında)
AI yanıtı yok     : ${count('AI_YANIT_YOK')}   (LLM hatası veya HEAL=off; doğru/yanlış sayılmadı)
Passed with healing: ${rows.filter((r) => r.passedWithHealing).length}   (onarımla geçen test; selector koda yazılana kadar görünür kalır)
Onarma süresi     : ${rows.reduce((a, r) => a + (r.status && r.status !== 'disabled' ? r.durationMs ?? 0 : 0), 0) / 1000} sn toplam (eski selector için 2 sn bekleme dahil)`);

fs.mkdirSync('results/healing', { recursive: true });
// Onay ekranı sadece gerçek önerileri gösterir; varsa önceki kararlar korunur
const suggestions = rows.filter((r) => ['healed', 'needs_review', 'blocked', 'invalid', 'refused'].includes(r.status ?? ''));
fs.writeFileSync('results/healing/suggestions.json', JSON.stringify(suggestions, null, 2));
console.log(`\nOnay ekranı için: results/healing/suggestions.json (${suggestions.length} kayıt) -> npm run heal:review`);
