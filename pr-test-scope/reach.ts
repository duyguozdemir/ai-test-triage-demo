/**
 * "Reasonable to run": which tests execute the code a PR changes, measured on the base version.
 *
 * Rules, fixed before any model run:
 * 1. A test reaches a change if it executes a changed character of the old code. For a pure insertion, the point of
 *    insertion counts. HTML outside <script> is reached by every test that opens that page.
 * 2. Code that every test executes (the header loads the cart on every page) is background. It counts only if the PR
 *    changes nothing else; then every test is reasonable.
 * 3. CSS never makes a test reasonable. It belongs to the manual checks.
 */
import fs from 'node:fs';
import path from 'node:path';

interface Range { startOffset: number; endOffset: number; count: number }
interface Fn { ranges: Range[] }
/** file (relative to the app) -> 1 for every character the test executed */
export type Painted = Map<string, Uint8Array>;
export interface Span { file: string; start: number; end: number }

function paint(target: Uint8Array, functions: Fn[], shift = 0) {
  const own = new Uint8Array(target.length);
  const ranges = functions.flatMap((f) => f.ranges).sort((a, b) => b.endOffset - b.startOffset - (a.endOffset - a.startOffset));
  for (const r of ranges) own.fill(r.count > 0 ? 1 : 0, r.startOffset + shift, r.endOffset + shift);
  own.forEach((v, i) => { if (v) target[i] = 1; });
}

const pageFile = (p: string) => `public/${p === '/' ? 'index' : p.startsWith('/product/') ? 'product' : p.slice(1)}.html`;

/** V8 offsets count UTF-16 units, like JS strings, so string indexes can be used directly. */
export function readCoverage(coverageDir: string, appDir: string): Map<string, Painted[]> {
  const sources = new Map<string, string>();
  for (const f of ['server.js', ...fs.readdirSync(path.join(appDir, 'public')).map((n) => `public/${n}`)]) sources.set(f, fs.readFileSync(path.join(appDir, f), 'utf8'));
  const out = new Map<string, Painted[]>();
  for (const name of fs.readdirSync(coverageDir).filter((n) => n.endsWith('.json')).sort()) {
    const data = JSON.parse(fs.readFileSync(path.join(coverageDir, name), 'utf8'));
    const painted: Painted = new Map([...sources].map(([f, s]) => [f, new Uint8Array(s.length + 1)]));

    const serverDir = path.join(coverageDir, name.slice(0, -5));
    const server = fs.readdirSync(serverDir).flatMap((n) => JSON.parse(fs.readFileSync(path.join(serverDir, n), 'utf8')).result).filter((r) => r.url.endsWith('/server.js'));
    if (server.length !== 1) throw new Error(`${data.test}: expected one server coverage entry, got ${server.length}`);
    paint(painted.get('server.js')!, server[0].functions);

    for (const s of data.scripts) {
      if (!s.source) continue;
      for (const [f, text] of sources) {
        if (f === 'server.js') continue;
        const shift = text.indexOf(s.source);
        if (shift >= 0) paint(painted.get(f)!, s.functions, shift);
      }
    }
    for (const p of data.visited.map(pageFile)) {
      const text = sources.get(p);
      if (!text) continue;
      const open = text.indexOf('<script type="module">');
      const close = text.lastIndexOf('</script>');
      painted.get(p)!.fill(1, 0, open).fill(1, close);
    }
    out.set(data.test, [...(out.get(data.test) ?? []), painted]);
  }
  return out;
}

/** Changed parts of the old files, from `git diff -U0`. */
export function changedSpans(diff: string, appDir: string): Span[] {
  const spans: Span[] = [];
  let file = '';
  let lines: string[] = [];
  let hunk: { at: number; old: string[]; new: string[] } | null = null;
  const offset = (line: number) => lines.slice(0, line).reduce((n, l) => n + l.length + 1, 0);
  const flush = () => {
    if (!hunk) return;
    const a = hunk.old.join('\n');
    const b = hunk.new.join('\n');
    // "@@ -12,0" means: inserted after line 12
    const base = hunk.old.length ? offset(hunk.at - 1) : offset(hunk.at);
    let pre = 0;
    let post = 0;
    if (hunk.old.length) {
      while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
      while (post < a.length - pre && post < b.length - pre && a[a.length - 1 - post] === b[b.length - 1 - post]) post++;
    }
    spans.push({ file, start: base + pre, end: base + a.length - post });
    hunk = null;
  };
  for (const line of diff.split('\n')) {
    if (line.startsWith('diff --git')) flush();
    else if (!hunk && line.startsWith('--- a/')) {
      file = line.slice(6);
      lines = fs.readFileSync(path.join(appDir, file), 'utf8').split('\n');
    } else if (!hunk && line.startsWith('--- /dev/null')) throw new Error('new files are not supported');
    else if (line.startsWith('@@')) {
      flush();
      hunk = { at: Number(/^@@ -(\d+)/.exec(line)![1]), old: [], new: [] };
    } else if (hunk && line.startsWith('-')) hunk.old.push(line.slice(1));
    else if (hunk && line.startsWith('+')) hunk.new.push(line.slice(1));
  }
  flush();
  return spans;
}

export function reasonableTests(spans: Span[], coverage: Map<string, Painted[]>, appDir: string): { tests: string[]; background: boolean; unstable: string[] } {
  const code = spans.filter((s) => !s.file.endsWith('.css'));
  const tests = [...coverage.keys()];
  if (!code.length) return { tests: [], background: false, unstable: [] };

  // the characters to look at: the changed ones that are not blank, or the insertion point
  const points = code.flatMap(({ file, start, end }) => {
    if (end <= start) return [{ file, at: start }];
    const text = fs.readFileSync(path.join(appDir, file), 'utf8');
    return Array.from({ length: end - start }, (_, i) => start + i).filter((i) => /\S/.test(text[i])).map((at) => ({ file, at }));
  });
  // a test executes a point if most of its repeats do (some requests race with the end of the test)
  const share = (t: string, p: { file: string; at: number }) => coverage.get(t)!.filter((r) => r.get(p.file)![p.at]).length / coverage.get(t)!.length;
  const table = points.map((p) => tests.map((t) => share(t, p)));
  const specific = table.filter((row) => !row.every((s) => s > 0.5));
  if (!specific.length || !specific.some((row) => row.some((s) => s > 0.5))) {
    const all = table.some((row) => row.every((s) => s > 0.5));
    return { tests: all ? tests : [], background: all, unstable: [] };
  }
  return {
    tests: tests.filter((_, i) => specific.some((row) => row[i] > 0.5)),
    background: false,
    unstable: tests.filter((_, i) => { const m = Math.max(...specific.map((row) => row[i])); return m > 0 && m < 1; }),
  };
}
