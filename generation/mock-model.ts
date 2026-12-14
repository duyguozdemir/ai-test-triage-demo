/**
 * Fake model for generation (LLM_PROVIDER=mock). No network, no API key. For CI and dry runs.
 *
 *  - gen:     replays the committed test in generation/generated/<ID>.spec.ts, so the pipeline
 *             (gen -> gen:run -> gen:evaluate) runs on known tests. A case without one gets a
 *             placeholder test marked MOCK.
 *  - repair:  returns the current test unchanged (a mock cannot fix anything).
 * Scores from a mock run measure the committed tests, not a model.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { LLMRequest } from '../shared/llm';

const GENERATED = path.join(path.dirname(new URL(import.meta.url).pathname), 'generated');
const fence = (code: string) => '```ts\n' + code.trimEnd() + '\n```';

export function mockGenerationModel(req: LLMRequest): string {
  const current = req.user.match(/## Current test\n```ts\n([\s\S]*?)```/)?.[1];
  if (current) return fence(current);

  const id = req.user.match(/^ID: (.*)$/m)?.[1]?.trim() ?? 'UNKNOWN';
  const title = req.user.match(/^Title: (.*)$/m)?.[1]?.trim() ?? '';
  const committed = path.join(GENERATED, `${id.replace(/[^A-Za-z0-9._-]+/g, '_')}.spec.ts`);
  if (fs.existsSync(committed)) return fence(fs.readFileSync(committed, 'utf8'));
  return fence(`import { test, expect } from '@playwright/test';

// MOCK: no model was called. Placeholder so the pipeline can run; it checks nothing from the case.
test(${JSON.stringify(`${id} ${title} (mock)`)}, async ({ page }) => {
  await page.goto('https://www.saucedemo.com');
  await expect(page).toHaveTitle(/Swag Labs/);
});`);
}
