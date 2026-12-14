/**
 * Root-cause grouping: failures with the same category and the same normalized error message
 * are one cause. "10 tests, 1 cause: browser failed to launch" instead of 10 separate items.
 */
import crypto from 'node:crypto';

// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[[0-9;]*m/g;

/**
 * Error message without the parts that differ between runs or tests of the same cause:
 * call logs, timings, line/column numbers, ids, temp paths, retry counters.
 */
export function normalizeError(message: string): string {
  let m = message.replace(ANSI, '');
  // Playwright's call log repeats the action with retry counts and headers; the cause is above it.
  // Keep only which locator it waited for: a click timeout on #save and on #login are different causes.
  const waited = m.match(/waiting for (locator\(.+?\))\s*$/m)?.[1];
  m = m.split(/\n\s*Call log:/)[0] + (waited && !/^Locator:/m.test(m) ? `\nwaiting for ${waited}` : '');
  // Browser-launch failures print a big ASCII box after the first line; the first line is the cause
  m = m.split(/\n[╔║╚]/)[0];
  return m
    // Absolute file paths (not URLs): machine-specific, keep only the file name
    .replace(/(^|[\s'"(])(\/[^\s'"()]+\/)([^\s'"()/]+)/g, '$1<path>/$3')
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '<uuid>')
    .replace(/\b[0-9a-f]{12,}\b/gi, '<hex>')
    .replace(/\b\d+(\.\d+)?\s?(ms|s|sec|seconds)\b/gi, '<time>')
    .replace(/:\d+:\d+\b/g, ':<line>')
    .replace(/\/(\d+)(?=[/?"'\s]|$)/g, '/<id>') // /v1/stock/42
    .replace(/\b\d{4,}\b/g, '<n>')
    .replace(/\d+ ×/g, '<n> ×')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim()
    .slice(0, 600);
}

/** First readable line of the normalized message: "browserType.launch: Executable doesn't exist at <path>" */
/** Plain-language label for common infrastructure causes. */
const KNOWN_CAUSES: [RegExp, string][] = [
  [/browserType\.launch|Executable doesn't exist|Failed to launch/i, 'Tarayıcı başlatılamadı'],
  [/ENOTFOUND|EAI_AGAIN|getaddrinfo/i, 'DNS çözülemedi'],
  [/ECONNREFUSED/i, 'Bağlantı reddedildi'],
];

export function causeLine(normalized: string): string {
  const line = (normalized.split('\n').find((l) => l.trim()) ?? '(no error message)').replace(/^(Error|TimeoutError):\s*/, '');
  // "expect(locator).toHaveText(expected) failed" alone says little: add where and what
  const locator = normalized.match(/^Locator:\s*(.+)$/m)?.[1]?.trim();
  const expected = normalized.match(/^Expected(?: pattern| string)?:\s*(.+)$/m)?.[1]?.trim();
  const received = normalized.match(/^Received(?: string)?:\s*(.+)$/m)?.[1]?.trim();
  const waiting = normalized.match(/waiting for (locator\(.+\))/)?.[1];
  const parts = [line.replace(/\s*\/\/ Object\.is equality/, '')];
  const known = KNOWN_CAUSES.find(([re]) => re.test(normalized));
  if (known) parts.unshift(`${known[1]}:`);
  if (locator ?? waiting) parts.push(`@ ${locator ?? waiting}`);
  if (expected || received) parts.push(`(beklenen ${expected ?? '?'}, gelen ${received ?? '?'})`);
  return parts.join(' ').slice(0, 200);
}

export function signature(category: string, errorMessage: string): string {
  return `${category}|${normalizeError(errorMessage)}`;
}

/** Short, stable id for a signature, used for file names: G-1a2b3c4d */
export function groupId(sig: string): string {
  return `G-${crypto.createHash('sha1').update(sig).digest('hex').slice(0, 8)}`;
}

export interface Group<T> {
  id: string;
  category: string;
  signature: string;
  cause: string;
  items: T[];
}

export function groupBy<T extends { category: string; errorMessage: string }>(items: T[]): Group<T>[] {
  const map = new Map<string, Group<T>>();
  for (const it of items) {
    const sig = signature(it.category, it.errorMessage);
    const g = map.get(sig) ?? { id: groupId(sig), category: it.category, signature: sig, cause: causeLine(normalizeError(it.errorMessage)), items: [] };
    g.items.push(it);
    map.set(sig, g);
  }
  // Biggest causes first
  return [...map.values()].sort((a, b) => b.items.length - a.items.length || a.category.localeCompare(b.category));
}
