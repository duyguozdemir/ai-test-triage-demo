/**
 * From triage to action. Groups failures by root cause and writes drafts. Dry-run by default:
 * nothing is sent anywhere unless --send is given AND SLACK_WEBHOOK_URL is set.
 *
 *   npm run triage:actions                                   -> results/triage.json + results/latest.json
 *   npm run triage:actions -- --input results/triage-baseline.json
 *   npm run triage:actions -- --send                         -> also posts the Slack message (needs SLACK_WEBHOOK_URL)
 *   TRIAGE_MIN_CONFIDENCE=0.5 npm run triage:actions
 *
 * Output (results/actions/):
 *   summary.md                  groups, actions taken, "needs human review"
 *   jira/<group-id>.md          PRODUCT_BUG: Jira-ready bug draft per group
 *   slack-environment.md/.json  ENVIRONMENT: Slack message draft
 *   quarantine-candidates.md    FLAKY: quarantine candidates with run history
 */
import fs from 'node:fs';
import path from 'node:path';
import { collectFailures, loadHistory, readReport, runTimeline, stripComments, type FailedTest } from './report';
import { causeLine, groupBy, normalizeError, type Group } from './group';
import { mask } from './mask';
import type { TriageItem } from './triage';

try {
  if (fs.existsSync('.env')) process.loadEnvFile('.env');
} catch {
  /* older Node */
}

const ROOT = process.cwd();
const args = process.argv.slice(2);
const arg = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const inputPath = arg('--input') ?? path.join(ROOT, 'results/triage.json');
const reportPath = arg('--report') ?? path.join(ROOT, 'results/latest.json');
const historyDir = arg('--history') ?? path.join(ROOT, 'results/history');
const outDir = arg('--out') ?? path.join(ROOT, 'results/actions');
const send = args.includes('--send');
const MIN_CONF = Number(process.env.TRIAGE_MIN_CONFIDENCE ?? 0.7);

type Item = TriageItem & { errorMessage: string; failure?: FailedTest };

const EMOJI: Record<string, string> = { PRODUCT_BUG: '🐞', TEST_BUG: '🧪', ENVIRONMENT: '🌩️', FLAKY: '🎲', TEST_DATA: '🗃️' };
const pct = (n: number) => `%${Math.round(n * 100)}`;
const rel = (p: string) => path.relative(ROOT, p) || p;

function sourceOf(i: TriageItem, input: string): string {
  if (i.source) return i.source;
  if (i.fallback || /baseline/.test(input)) return 'kural tabanlı';
  return 'LLM (model kaydedilmemiş)';
}

/** "real model" / "mock" / "rule-based" for the header of every output. */
function kindOf(sources: string[]): string {
  const kinds = new Set(sources.map((s) => (s.includes('mock') ? 'mock' : s.includes('real model') ? 'real model' : s === 'kural tabanlı' ? 'rule-based (no model)' : s.startsWith('LLM (') ? 'model not recorded' : s)));
  return [...kinds].join(' + ');
}

/** Test code -> numbered, readable steps. Only statements; no assertions-as-steps duplication. */
function stepsFromCode(src: string): string[] {
  const body = stripComments(src).split('\n').slice(1, -1); // drop test( ... and closing });
  return body
    .map((l) => l.trim().replace(/^await\s+/, '').replace(/;$/, ''))
    .filter((l) => l && !/^[})\]]+[,;)]*$/.test(l))
    .slice(0, 15);
}

function expectedActual(msg: string, title: string): { expected: string; actual: string } {
  const m = msg.replace(/\u001b\[[0-9;]*m/g, '');
  const exp = m.match(/^Expected(?: pattern| string)?:\s*(.+)$/m)?.[1];
  const rec = m.match(/^Received(?: string)?:\s*(.+)$/m)?.[1];
  if (exp || rec) return { expected: exp ?? '-', actual: rec ?? '-' };
  return { expected: `Test geçer: "${title}"`, actual: causeLine(normalizeError(m)) };
}

// ------------------------------------------------------------------ load

if (!fs.existsSync(inputPath)) {
  console.error(`Triage sonucu bulunamadı: ${inputPath}. Önce "npm run triage" veya "npm run triage:baseline" çalıştır.`);
  process.exit(1);
}
const triage = JSON.parse(fs.readFileSync(inputPath, 'utf8')) as TriageItem[];
const failures = fs.existsSync(reportPath) ? collectFailures(readReport(reportPath), loadHistory(historyDir), ROOT) : [];
const byTitle = new Map(failures.map((f) => [f.title, f]));

const items: Item[] = triage.map((t) => {
  const failure = byTitle.get(t.title);
  return { ...t, source: sourceOf(t, inputPath), errorMessage: t.errorMessage ?? mask(failure?.errorMessage ?? ''), failure };
});
const missing = items.filter((i) => !i.failure).length;
const groups = groupBy(items);
const kind = kindOf(items.map((i) => i.source!));
const mode = send ? (process.env.SLACK_WEBHOOK_URL ? 'SEND (Slack)' : 'dry-run (--send verildi ama SLACK_WEBHOOK_URL yok)') : 'dry-run';

fs.rmSync(path.join(outDir, 'jira'), { recursive: true, force: true });
fs.mkdirSync(path.join(outDir, 'jira'), { recursive: true });
for (const f of ['slack-environment.md', 'slack-environment.json', 'quarantine-candidates.md']) fs.rmSync(path.join(outDir, f), { force: true });

const header = (title: string) =>
  [`# ${title}`, '', `> **${kind}** · kaynak: \`${rel(inputPath)}\` · ${mode} · güven eşiği ${pct(MIN_CONF)} · ${new Date().toISOString()}`, ''];

// ------------------------------------------------------------------ decide

const confident = (g: Group<Item>) => Math.min(...g.items.map((i) => i.confidence)) >= MIN_CONF;
const review = groups.filter((g) => !confident(g));
const act = groups.filter(confident);
const written: string[] = [];

// PRODUCT_BUG -> Jira draft per group
for (const g of act.filter((g) => g.category === 'PRODUCT_BUG')) {
  const first = g.items[0];
  const f = first.failure;
  const { expected, actual } = expectedActual(first.errorMessage, first.title);
  const steps = f ? stepsFromCode(f.testSource) : [];
  const shot = g.items.map((i) => i.failure?.screenshot).find(Boolean);
  const md = [
    ...header(`[Bug] ${first.title}${g.items.length > 1 ? ` (+${g.items.length - 1} test)` : ''}`),
    `**Tür:** Bug · **Kök neden grubu:** \`${g.id}\` · **Etkilenen test:** ${g.items.length}`,
    '',
    '## Özet',
    g.cause,
    '',
    '## Etkilenen testler',
    ...g.items.map((i) => `- ${i.title} — \`${i.file}:${i.line}\`${i.history.runs ? ` · son ${i.history.runs} koşuda ${i.history.failures} kez kırıldı` : ''}`),
    '',
    '## Adımlar (test kodundan)',
    ...(steps.length ? steps.map((s, n) => `${n + 1}. \`${s}\``) : ['- (test kodu bulunamadı)']),
    '',
    '## Beklenen',
    expected,
    '',
    '## Gerçekleşen',
    actual,
    '',
    '## Hata',
    '```',
    first.errorMessage.split('\n').slice(0, 15).join('\n').trim() || '-',
    '```',
    '',
    '## Ekran görüntüsü',
    shot ? `\`${shot}\`${fs.existsSync(path.join(ROOT, shot)) ? '' : ' (dosya artık yok; test-results/ yeniden koşuda silinir)'}` : '- (yok)',
    '',
    '## Triage',
    ...g.items.map((i) => `- ${i.title}: **${i.category}** · güven ${pct(i.confidence)} · ${i.source} — ${i.reason}`),
    ...(first.suggested_action && first.suggested_action !== '-' ? ['', `**Öneri:** ${first.suggested_action}`] : []),
    '',
    '_Taslak. Jira\'ya gönderilmedi; kontrol edip elle aç._',
    '',
  ].join('\n');
  const file = path.join(outDir, 'jira', `${g.id}.md`);
  fs.writeFileSync(file, md);
  written.push(rel(file));
}

// ENVIRONMENT -> Slack message draft
const env = act.filter((g) => g.category === 'ENVIRONMENT');
let slackStatus = '';
if (env.length) {
  const total = env.reduce((a, g) => a + g.items.length, 0);
  const text = [
    `🌩️ *Ortam sorunu: ${total} test, ${env.length} neden*`,
    ...env.map((g) => `• *${g.items.length} test:* ${g.cause}\n   ${g.items.map((i) => i.title).join(', ')}`),
    `_Kaynak: ${kind}. Testler değil altyapı; ilgili servisi / CI ortamını kontrol edin._`,
  ].join('\n');
  fs.writeFileSync(path.join(outDir, 'slack-environment.json'), JSON.stringify({ text }, null, 2));
  fs.writeFileSync(path.join(outDir, 'slack-environment.md'), [...header('Slack mesajı taslağı (ENVIRONMENT)'), text, ''].join('\n'));
  written.push(rel(path.join(outDir, 'slack-environment.md')));
  const url = process.env.SLACK_WEBHOOK_URL;
  if (send && url) {
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) });
    slackStatus = res.ok ? 'gönderildi' : `gönderilemedi (${res.status})`;
  } else slackStatus = send ? 'gönderilmedi: SLACK_WEBHOOK_URL yok' : 'gönderilmedi (dry-run; göndermek için --send)';
}

// FLAKY -> quarantine candidates with run history
const flaky = act.filter((g) => g.category === 'FLAKY').flatMap((g) => g.items);
if (flaky.length) {
  const md = [
    ...header('Karantina adayları (FLAKY)'),
    `Geçmiş: \`${rel(historyDir)}\` (eskiden yeniye, ✓ geçti ✗ kırıldı)`,
    '',
    '| Test | Dosya | Geçmiş | Koşular | Güven | Neden |',
    '|---|---|---|---|---|---|',
    ...flaky.map(
      (i) =>
        `| ${i.title} | \`${i.file}:${i.line}\` | ${i.history.failures}/${i.history.runs} kırıldı | ${runTimeline(historyDir, i.title) || '-'} | ${pct(i.confidence)} | ${i.reason.replace(/\|/g, '/')} |`,
    ),
    '',
    '_Öneri: karantinaya al (ör. `test.fixme` veya ayrı bir "quarantine" projesi), kök nedeni düzeltilince geri al. Hiçbir test otomatik değiştirilmedi._',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(outDir, 'quarantine-candidates.md'), md);
  written.push(rel(path.join(outDir, 'quarantine-candidates.md')));
}

// ------------------------------------------------------------------ summary

const actionFor = (g: Group<Item>) =>
  !confident(g)
    ? '🔎 insan incelemesi'
    : g.category === 'PRODUCT_BUG'
      ? `Jira taslağı \`jira/${g.id}.md\``
      : g.category === 'ENVIRONMENT'
        ? 'Slack taslağı'
        : g.category === 'FLAKY'
          ? 'karantina adayı'
          : 'aksiyon tanımlı değil';

const summary = [
  ...header('Triage aksiyonları'),
  `**${items.length} test, ${groups.length} neden.** ${act.length} grup için aksiyon, ${review.length} grup insan incelemesinde.`,
  ...(missing ? ['', `> ⚠️ ${missing} test \`${rel(reportPath)}\` içinde bulunamadı: adımlar ve ekran görüntüsü eksik.`] : []),
  '',
  '## Kök nedene göre',
  '',
  '| Grup | Kategori | Test | Neden | En düşük güven | Aksiyon |',
  '|---|---|---:|---|---:|---|',
  ...groups.map(
    (g) =>
      `| \`${g.id}\` | ${EMOJI[g.category] ?? ''} ${g.category} | ${g.items.length} | ${g.cause.replace(/\|/g, '/')} | ${pct(Math.min(...g.items.map((i) => i.confidence)))} | ${actionFor(g)} |`,
  ),
  '',
  `## 🔎 İnsan incelemesi gerekiyor (güven < ${pct(MIN_CONF)})`,
  '',
  ...(review.length
    ? review.flatMap((g) => g.items.map((i) => `- **${i.title}** · ${i.category} ${pct(i.confidence)} · ${i.source} — ${i.reason}`))
    : ['- yok']),
  '',
  '## Yazılan taslaklar',
  '',
  ...(written.length ? written.map((w) => `- \`${w}\``) : ['- yok']),
  ...(slackStatus ? ['', `Slack: ${slackStatus}`] : []),
  '',
].join('\n');
fs.writeFileSync(path.join(outDir, 'summary.md'), summary);

console.log(`🧭 triage:actions · ${kind} · ${mode} · eşik ${pct(MIN_CONF)}`);
console.log(`   ${items.length} test, ${groups.length} neden → ${act.length} aksiyon grubu, ${review.length} insan incelemesi`);
for (const g of groups) console.log(`   ${EMOJI[g.category] ?? ''} ${String(g.items.length).padStart(2)} test · ${g.category.padEnd(11)} · ${actionFor(g).replace(/`/g, '')} · ${g.cause.slice(0, 80)}`);
if (slackStatus) console.log(`   Slack: ${slackStatus}`);
console.log(`   → ${rel(path.join(outDir, 'summary.md'))}`);
