/**
 * Shows how a spreadsheet / test management export is read. No LLM call.
 *
 *   npm run gen:inspect                                              -> generation/manual-cases.xlsx
 *   npm run gen:inspect -- --file export.csv --map mapping.json
 *   npm run gen:inspect -- --file export.csv --map mapping.json --all   (every case, not just 2)
 *
 * Prints the detected columns, the layout and the first 2 cases exactly as they'd be sent
 * to the model (the user message; the system prompt is the same for every case).
 */
import { readCasesDetailed } from './cases';
import { caseToPrompt, parseArgs, selectCases } from './lib';

const { file, map, ids, flags } = parseArgs();
const r = await readCasesDetailed(file, map);
const cases = selectCases(r.cases, ids);
const shown = flags.includes('--all') ? cases : cases.slice(0, 2);

console.log(`\nFile:    ${r.file}${r.sheet ? ` (sheet "${r.sheet}")` : ''}`);
console.log(`Columns: ${r.columnSource}`);
for (const [field, col] of Object.entries(r.columns)) console.log(`  ${field.padEnd(14)} ← ${col === null ? '(none)' : `"${col}"`}`);
console.log(`Layout:  ${r.layout} (${r.layoutReason})`);
console.log(`Rows:    ${r.dataRows} data row(s) → ${r.cases.length} case(s): ${r.cases.map((c) => c.id).join(', ')}`);
if (r.warnings.length) console.log(`Warnings: ${r.warnings.length} (above)`);
console.log(`\nNo LLM call. ${shown.length === cases.length ? 'All' : `First ${shown.length} of ${cases.length}`} case(s), exactly as sent to the model:`);
for (const c of shown) console.log(`\n───── ${c.id} ─────\n${caseToPrompt(c)}`);
console.log('');
