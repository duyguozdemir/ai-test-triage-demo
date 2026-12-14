/**
 * Healing module's view of the shared LLM client (shared/llm.ts).
 * Kept as a thin wrapper so existing imports keep working.
 */
import { callLLM as sharedCall, llmProvider, type LLMRequest } from '../shared/llm';

export { LLMError } from '../shared/llm';

export function llmConfigured() {
  return llmProvider();
}

/** Healing answer is a short JSON object. */
export const HEAL_MAX_TOKENS = 500;

export function callLLM(
  system: string,
  user: string,
  maxTokens = Number(process.env.HEAL_MAX_TOKENS ?? HEAL_MAX_TOKENS),
  json = true,
  mock?: LLMRequest['mock'],
): Promise<string> {
  return sharedCall({ system, user, maxTokens, json, mock });
}
