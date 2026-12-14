/**
 * Kullanım:
 *   npm run triage                 -> LLM ile sınıflandır
 *   npm run triage:baseline        -> kural tabanlı sınıflandır (API anahtarı gerekmez)
 *   npm run triage -- --report results/history/run-03.json
 *
 * Çıktılar: results/triage.json, results/triage-report.md (+ SLACK_WEBHOOK_URL varsa Slack mesajı)
 */
import fs from 'node:fs';
import path from 'node:path';
import { collectFailures, loadHistory, readReport, type FailedTest } from './report';
import { CATEGORIES, classifyBaseline, classifyWithLLM, llmProvider, type Category, type Verdict } from './classify';
import { LLMError, describeLLM } from '../shared/llm';
import { mask } from './mask';
import { causeLine, groupBy, groupId, normalizeError, signature } from './group';

// .env varsa yükle (Node 20.12+)
try {
  if (fs.existsSync('.env')) process.loadEnvFile('.env');
} catch {
  /* eski Node: değişkenleri export ile ver */
}

const ROOT = process.cwd();
const args = process.argv.slice(2);
const arg = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const useBaseline = args.includes('--baseline');
const reportPath = arg('--report') ?? path.join(ROOT, 'results/latest.json');
const outPrefix = arg('--out') ?? path.join(ROOT, useBaseline ? 'results/triage-baseline' : 'results/triage');
const CONCURRENCY = Number(process.env.TRIAGE_CONCURRENCY ?? 3);

const EMOJI: Record<Category, string> = {
  PRODUCT_BUG: '🐞',
  TEST_BUG: '🧪',
  ENVIRONMENT: '🌩️',
  FLAKY: '🎲',
  TEST_DATA: '🗃️',
};

export interface TriageItem extends Verdict {
  title: string;
  file: string;
  line: number;
  history: FailedTest['history'];
  /** LLM modunda çağrı başarısız olup kural tabanlıya düşüldüyse true */
  fallback?: boolean;
  /** Maskelenmiş hata mesajı (gruplama ve aksiyon taslakları için) */
  errorMessage?: string;
  /** Kök neden grubu: kategori + normalize edilmiş hata */
  groupId?: string;
  cause?: string;
  /** Kararı kim verdi: "anthropic / claude-sonnet-5-5 (real model)", "mock (no real model)" veya "kural tabanlı" */
  source?: string;
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (t: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

function toMarkdown(items: TriageItem[], mode: string): string {
  const lines = [`# Başarısız test triyajı (${mode})`, '', `Toplam başarısız test: **${items.length}**`, ''];
  const fallbacks = items.filter((i) => i.fallback).length;
  if (fallbacks)
    lines.push(`> ⚠️ **${fallbacks}/${items.length} test LLM hatası nedeniyle kural tabanlı sınıflandırıldı.** Bu sonuçlar LLM sonucu değildir.`, '');

  // Önce kök nedene göre gruplar: aynı nedenden kırılan 10 test tek satır
  const groups = groupBy(items.map((i) => ({ ...i, errorMessage: i.errorMessage ?? '' })));
  lines.push(`## Kök nedene göre (${items.length} test, ${groups.length} neden)`, '');
  for (const g of groups) {
    const n = g.items.length;
    lines.push(`- ${EMOJI[g.category as Category]} **${n} test, 1 neden:** ${g.cause} · ${g.category} · \`${g.id}\``);
    if (n > 1) lines.push(`  - ${g.items.map((i) => i.title).join(' · ')}`);
  }
  lines.push('', '## Kategoriye göre', '');
  for (const cat of CATEGORIES) {
    const group = items.filter((i) => i.category === cat);
    if (!group.length) continue;
    lines.push(`### ${EMOJI[cat]} ${cat} (${group.length})`, '');
    for (const g of group.sort((a, b) => b.confidence - a.confidence)) {
      const hist = g.history.runs ? ` · geçmiş ${g.history.failures}/${g.history.runs}` : '';
      lines.push(`- **${g.title}** — \`${g.file}:${g.line}\` · güven %${Math.round(g.confidence * 100)}${hist}`);
      lines.push(`  - Neden: ${g.reason}`);
      if (g.suggested_action && g.suggested_action !== '-') lines.push(`  - Öneri: ${g.suggested_action}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

async function postToSlack(items: TriageItem[]) {
  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) return;
  const counts = CATEGORIES.map((c) => [c, items.filter((i) => i.category === c).length] as const).filter(([, n]) => n);
  const bugs = items.filter((i) => i.category === 'PRODUCT_BUG');
  const text = [
    `*Gece regresyonu: ${items.length} başarısız test*`,
    counts.map(([c, n]) => `${EMOJI[c]} ${c}: ${n}`).join('  ·  '),
    bugs.length ? `\n*Önce bunlara bak (olası gerçek bug):*\n${bugs.map((b) => `• ${b.title} — ${b.reason}`).join('\n')}` : '',
  ].join('\n');
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) });
  console.log(res.ok ? '📨 Slack mesajı gönderildi' : `⚠️  Slack hatası: ${res.status}`);
}

async function main() {
  if (!fs.existsSync(reportPath)) {
    console.error(`Rapor bulunamadı: ${reportPath}\nÖnce "npm test" veya "npm run test:history" çalıştır.`);
    process.exit(1);
  }
  if (!useBaseline && !llmProvider()) {
    console.error('LLM ayarlı değil. ANTHROPIC_API_KEY / OPENAI_API_KEY tanımla ya da "npm run triage:baseline" kullan.');
    process.exit(1);
  }

  const history = loadHistory(path.join(ROOT, 'results/history'));
  const failures = collectFailures(readReport(reportPath), history, ROOT);
  const mode = useBaseline ? 'kural tabanlı, model yok' : `LLM: ${describeLLM()}`;
  console.log(`🔎 ${failures.length} başarısız test bulundu (${mode})\n`);

  const started = Date.now();
  const items = await mapLimit(failures, useBaseline ? 1 : CONCURRENCY, async (f) => {
    let verdict: Verdict;
    let fallback = false;
    try {
      verdict = useBaseline ? classifyBaseline(f) : await classifyWithLLM(f);
    } catch (e) {
      // Wrong key / rejected parameter: every test would fail the same way. Stop instead of
      // quietly turning the whole run into a rule-based one.
      if (e instanceof LLMError && e.kind === 'config') throw e;
      console.warn(`⚠️  ${f.title}: ${(e as Error).message} -> kural tabanlıya düşüldü`);
      verdict = { ...classifyBaseline(f), reason: `(LLM hatası, kural tabanlı) ${classifyBaseline(f).reason}` };
      fallback = true;
    }
    console.log(`${EMOJI[verdict.category]} ${verdict.category.padEnd(11)} %${String(Math.round(verdict.confidence * 100)).padStart(3)}  ${f.title}`);
    const errorMessage = mask(f.errorMessage);
    const sig = signature(verdict.category, errorMessage);
    return {
      title: f.title,
      file: f.file,
      line: f.line,
      history: f.history,
      ...verdict,
      ...(fallback ? { fallback } : {}),
      errorMessage,
      groupId: groupId(sig),
      cause: causeLine(normalizeError(errorMessage)),
      source: useBaseline || fallback ? 'kural tabanlı' : describeLLM(),
    } satisfies TriageItem;
  });

  const fallbacks = items.filter((i) => i.fallback).length;
  if (fallbacks)
    console.warn(`\n⚠️  ${fallbacks}/${items.length} test LLM hatası nedeniyle kural tabanlı sınıflandırıldı. Bu sonuçlar LLM sonucu değil.`);

  fs.mkdirSync(path.dirname(outPrefix), { recursive: true });
  fs.writeFileSync(`${outPrefix}.json`, JSON.stringify(items, null, 2));
  fs.writeFileSync(`${outPrefix}-report.md`, toMarkdown(items, mode));
  console.log(`\n✅ ${((Date.now() - started) / 1000).toFixed(1)} sn · ${outPrefix}.json · ${outPrefix}-report.md`);
  await postToSlack(items);
}

main().catch((e) => {
  if (e instanceof LLMError) console.error(`\n❌ LLM ayarı hatası, triage durduruldu: ${e.message}`);
  else console.error(e);
  process.exit(1);
});
