/**
 * npm run flaky:export -- <target-dir>
 *
 * Writes a clean, standalone copy of the shop app and its tests for one Claude Code session:
 * app (with a no-op variants stub), tests (comments stripped), package.json, playwright.config.ts, a 3-line README.
 * Nothing else: no ground truth, reference fixes, scorer, results, git history or links to this repo.
 * Refuses a non-empty target. After writing, greps the target for words or case ids that would give the answer away.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { FLAKY, ORIGINAL_TESTS } from './lib';

export const FORBIDDEN_WORDS = ['slow', 'race', 'flaky', 'bug', 'delay', 'mutant'];
export const CASE_ID = /\b(F0[1-8]|P0[12]|C01)\b/;

const STUB = 'export default { wrap: (_name, handler) => handler };\n';

const CONFIG = `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: 0,
  fullyParallel: true,
  workers: 4,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4317',
    actionTimeout: 5_000,
  },
  webServer: {
    command: 'node app/server.js',
    url: 'http://localhost:4317/api/me',
    reuseExistingServer: false,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
`;

const PACKAGE = {
  name: 'northwind-shop',
  version: '1.0.0',
  private: true,
  type: 'module',
  scripts: { start: 'node app/server.js', test: 'playwright test' },
  devDependencies: { '@playwright/test': '^1.65.1' },
};

const README = `# Northwind Outfitters

A small shop app and its Playwright tests. Run: npm install && npx playwright install chromium && npx playwright test
`;

export function stripComments(text: string): string {
  const sf = ts.createSourceFile('x.ts', text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const ranges = new Map<number, ts.CommentRange>();
  const visit = (n: ts.Node) => {
    for (const r of ts.getLeadingCommentRanges(text, n.getFullStart()) ?? []) ranges.set(r.pos, r);
    for (const r of ts.getTrailingCommentRanges(text, n.getEnd()) ?? []) ranges.set(r.pos, r);
    for (const c of n.getChildren(sf)) visit(c);
  };
  visit(sf);
  let out = text;
  for (const r of [...ranges.values()].sort((a, b) => b.pos - a.pos)) {
    const lineStart = out.lastIndexOf('\n', r.pos - 1) + 1;
    const lineEndIdx = out.indexOf('\n', r.end);
    const lineEnd = lineEndIdx === -1 ? out.length : lineEndIdx;
    const whole = out.slice(lineStart, r.pos).trim() === '' && out.slice(r.end, lineEnd).trim() === '';
    out = whole ? out.slice(0, lineStart) + out.slice(Math.min(lineEnd + 1, out.length)) : out.slice(0, r.pos).trimEnd() + out.slice(r.end);
  }
  return out;
}

function copyDir(src: string, dst: string, transform?: (file: string, text: string) => string) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name);
    const d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d, transform);
    else if (transform) fs.writeFileSync(d, transform(s, fs.readFileSync(s, 'utf8')));
    else fs.copyFileSync(s, d);
  }
}

/** The exported project, written to `target` (which must not exist or be empty). */
export function buildExport(target: string) {
  fs.mkdirSync(path.join(target, 'app'), { recursive: true });
  fs.copyFileSync(path.join(FLAKY, 'app', 'server.js'), path.join(target, 'app', 'server.js'));
  copyDir(path.join(FLAKY, 'app', 'public'), path.join(target, 'app', 'public'));
  fs.writeFileSync(path.join(target, 'app', 'variants.js'), STUB);
  copyDir(ORIGINAL_TESTS, path.join(target, 'tests'), (_f, text) => stripComments(text));
  fs.writeFileSync(path.join(target, 'playwright.config.ts'), CONFIG);
  fs.writeFileSync(path.join(target, 'package.json'), JSON.stringify(PACKAGE, null, 2) + '\n');
  fs.writeFileSync(path.join(target, 'README.md'), README);
}

export function leaks(dir: string): string[] {
  const found: string[] = [];
  const walk = (d: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        if (e.name === 'node_modules') continue;
        walk(p);
        continue;
      }
      const rel = path.relative(dir, p);
      for (const w of FORBIDDEN_WORDS) if (rel.toLowerCase().includes(w)) found.push(`${rel}: file name contains "${w}"`);
      fs.readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
        const low = line.toLowerCase();
        for (const w of FORBIDDEN_WORDS) if (low.includes(w)) found.push(`${rel}:${i + 1}: "${w}" in: ${line.trim().slice(0, 100)}`);
        const id = CASE_ID.exec(line);
        if (id) found.push(`${rel}:${i + 1}: case id "${id[0]}" in: ${line.trim().slice(0, 100)}`);
      });
    }
  };
  walk(dir);
  return found;
}

function main() {
  const arg = process.argv[2];
  if (!arg) {
    console.error('Usage: npm run flaky:export -- <target-dir>   (e.g. ~/flaky-fix-session-a)');
    process.exit(1);
  }
  const target = path.resolve(arg.replace(/^~(?=$|\/)/, os.homedir()));
  if (target === path.resolve(FLAKY, '..') || target.startsWith(path.resolve(FLAKY, '..') + path.sep)) {
    console.error(`Refusing: ${target} is inside this repo. Export to a folder outside it, so the session cannot see the ground truth.`);
    process.exit(1);
  }
  if (fs.existsSync(target) && fs.readdirSync(target).length) {
    console.error(`Refusing: ${target} is not empty.`);
    process.exit(1);
  }
  const existed = fs.existsSync(target);
  buildExport(target);
  const found = leaks(target);
  if (found.length) {
    console.error(`Export check FAILED: ${found.length} hint(s) found. The export was removed.\n` + found.map((f) => `  ${f}`).join('\n'));
    if (existed) for (const e of fs.readdirSync(target)) fs.rmSync(path.join(target, e), { recursive: true, force: true });
    else fs.rmSync(target, { recursive: true, force: true });
    process.exit(1);
  }
  const files: string[] = [];
  const walk = (d: string) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : files.push(path.relative(target, path.join(d, e.name)))));
  walk(target);
  console.log(`Exported to ${target} (${files.length} files):`);
  for (const f of files.sort()) console.log(`  ${f}`);
  console.log(`Check passed: no ${FORBIDDEN_WORDS.join('/')} and no case ids.`);
  console.log(`\nNext: cd ${target} && npm install && npx playwright install chromium && npx playwright test`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
