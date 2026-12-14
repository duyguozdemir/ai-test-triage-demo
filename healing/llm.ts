/**
 * Healing module's view of the shared LLM client (shared/llm.ts).
 * Kept as a thin wrapper so existing imports keep working.
 */
import { callLLM as sharedCall, llmProvider } from '../shared/llm';

export { LLMError } from '../shared/llm';

export function llmConfigured() {
  return llmProvider();
}

/** Healing answer is a short JSON object. */
export const HEAL_MAX_TOKENS = 500;

export function callLLM(system: string, user: string, maxTokens = HEAL_MAX_TOKENS, json = true): Promise<string> {
  return sharedCall({ system, user, maxTokens, json });
}
