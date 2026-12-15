/**
 * Prints how many tests passed only because a locator was healed, so a healed test never
 * passes silently. The same tests carry a "healed" annotation in the HTML/JSON report.
 */
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';

export default class HealingReporter implements Reporter {
  private healed: { title: string; passed: boolean; detail: string }[] = [];

  onTestEnd(test: TestCase, result: TestResult) {
    // Newer Playwright copies runtime annotations to both test and result: count each once
    const all = [...(result.annotations ?? []), ...test.annotations];
    const notes = all.filter((a, i) => a.type === 'healed' && all.findIndex((b) => b.type === a.type && b.description === a.description) === i);
    if (notes.length) this.healed.push({ title: test.title, passed: result.status === 'passed', detail: notes.map((a) => a.description).join('; ') });
  }

  onEnd(_result: FullResult) {
    if (process.env.HEAL_SAFEGUARDS === 'off') {
      console.log('\n🩹 healed-test visibility off (HEAL_SAFEGUARDS=off): healed tests are not annotated or counted, as in Part 2');
      return;
    }
    const passed = this.healed.filter((h) => h.passed);
    const strict = process.env.HEAL_MODE === 'strict';
    console.log(`\n🩹 passed with healing: ${passed.length}${strict ? ' (HEAL_MODE=strict: healed tests fail)' : ''}`);
    for (const h of this.healed) console.log(`   ${h.passed ? '✓' : '✘'} ${h.title}: ${h.detail}`);
    if (passed.length) console.log('   These tests pass on an AI-suggested selector. Review: npm run heal:evaluate && npm run heal:review');
  }
}
