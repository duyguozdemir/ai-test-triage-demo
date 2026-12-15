/**
 * One LLM client for triage (Part 1), healing (Part 2) and generation (Part 3).
 *
 * Providers:
 *  - anthropic: Messages API (ANTHROPIC_API_KEY, optional ANTHROPIC_WORKSPACE_ID / ANTHROPIC_BASE_URL)
 *  - openai:    any OpenAI-compatible /chat/completions API (OpenAI, Ollama via OPENAI_BASE_URL, ...)
 *  - mock:      LLM_PROVIDER=mock. No network; the calling module supplies a fake responder (req.mock).
 *               For CI and for exercising the pipeline. Reports say "mock", never "real model".
 *
 * Sampling: current Claude models (Opus 4.7+, Sonnet 5+, Haiku 5+, Fable, Mythos) reject `temperature`.
 * It is sent only when the model accepts it:
 *  - LLM_TEMPERATURE unset -> Anthropic: not sent; OpenAI-compatible: 0 (as before) if the model accepts it
 *  - LLM_TEMPERATURE=<n>   -> sent; if the model is known to reject it, the call fails with a clear error
 *  - LLM_TEMPERATURE=none  -> never sent
 * If the API still rejects a parameter, LLMError(kind: 'config') explains which one. Nothing is silently dropped.
 */
import fs from 'node:fs';

try {
  if (fs.existsSync('.env')) process.loadEnvFile('.env');
} catch {
  /* older Node: export the variables instead */
}

export type RealProvider = 'anthropic' | 'openai';
export type Provider = RealProvider | 'mock';

export interface LLMRequest {
  system: string;
  user: string;
  /** Output cap for this call (Anthropic: includes thinking tokens). */
  maxTokens: number;
  /** OpenAI-compatible only: ask for a JSON object (response_format). Never for code output. */
  json?: boolean;
  /** Fake model used when LLM_PROVIDER=mock. Without it, mock mode fails with a config error. */
  mock?: (req: LLMRequest) => string;
}

/**
 * kind 'config': wrong setup or a parameter the API rejects (401/403/404, 400). Retrying won't help.
 * kind 'output': the call worked but the answer is unusable (cut off at max_tokens, refusal).
 * kind 'transient': network / 429 / 5xx.
 */
export class LLMError extends Error {
  constructor(
    message: string,
    readonly kind: 'config' | 'output' | 'transient',
    readonly status?: number,
  ) {
    super(message);
    this.name = 'LLMError';
  }
}

export function llmProvider(): Provider | null {
  const p = process.env.LLM_PROVIDER?.toLowerCase();
  if (p === 'anthropic' || p === 'openai' || p === 'mock') return p;
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic';
  if (process.env.OPENAI_API_KEY || process.env.OPENAI_BASE_URL) return 'openai';
  return null;
}

export const DEFAULT_MODEL: Record<Provider, string> = { anthropic: 'claude-sonnet-5-5', openai: 'gpt-4o-mini', mock: 'mock' };

export function modelName(provider = llmProvider()): string {
  if (provider === 'mock') return 'mock';
  return process.env.LLM_MODEL ?? (provider ? DEFAULT_MODEL[provider] : 'none');
}

export function isMock(): boolean {
  return llmProvider() === 'mock';
}

/** "real model" or "mock", for every report header. */
export function modelKind(): 'real model' | 'mock' | 'no model' {
  const p = llmProvider();
  return p === 'mock' ? 'mock' : p ? 'real model' : 'no model';
}

/** "real model: anthropic / claude-sonnet-5-5", "real model: qwen2.5:7b via Ollama (local)" or "mock (no real model)" for report headers. */
export function describeLLM(): string {
  const p = llmProvider();
  if (p === 'mock') return 'mock (no real model)';
  if (!p) return 'no LLM configured';
  // Ollama's OpenAI-compatible API listens on port 11434 by default
  // An explicit LLM_TEMPERATURE goes into every report header, so runs with different sampling are not mixed up
  const t = process.env.LLM_TEMPERATURE?.trim() ? `, temperature ${process.env.LLM_TEMPERATURE.trim()}` : '';
  if (p === 'openai' && /:11434\b/.test(process.env.OPENAI_BASE_URL ?? '')) return `real model: ${modelName(p)} via Ollama (local)${t}`;
  return `real model: ${p} / ${modelName(p)}${t}`;
}

/** Whether the model accepts `temperature`. Known rejecters are listed; unknown models are assumed to accept it. */
export function acceptsTemperature(provider: RealProvider, model: string): boolean {
  const m = model.toLowerCase();
  if (provider === 'anthropic') {
    if (/fable|mythos/.test(m)) return false;
    const v = m.match(/claude-(opus|sonnet|haiku)-(\d+)(?:-(\d+))?/);
    if (!v) return true;
    const [major, minor] = [Number(v[2]), Number(v[3] ?? 0)];
    if (major >= 5) return false;
    if (v[1] === 'opus' && major === 4 && minor >= 7 && minor < 100) return false;
    return true;
  }
  // OpenAI reasoning models only accept the default temperature
  return !/^(o\d|gpt-5)/.test(m.replace(/^.*\//, ''));
}

/** The temperature to send, or undefined. Throws LLMError('config') if one was asked for and the model rejects it. */
export function resolveTemperature(provider: RealProvider, model: string): number | undefined {
  const raw = process.env.LLM_TEMPERATURE?.trim();
  const accepts = acceptsTemperature(provider, model);
  if (raw === undefined || raw === '') return provider === 'openai' && accepts ? 0 : undefined;
  if (raw.toLowerCase() === 'none') return undefined;
  const t = Number(raw);
  if (!Number.isFinite(t)) throw new LLMError(`LLM_TEMPERATURE="${raw}" is not a number (use e.g. 0, or "none").`, 'config');
  if (!accepts)
    throw new LLMError(
      `LLM_TEMPERATURE=${raw} is set, but ${model} does not accept "temperature" (the API returns 400). ` +
        `Unset LLM_TEMPERATURE or pick a model that supports it.`,
      'config',
    );
  return t;
}

/** Builds the provider request without sending it. Exported for tests and for `describe` output. */
export function buildRequest(req: LLMRequest, provider: RealProvider, model = modelName(provider)) {
  const temperature = resolveTemperature(provider, model);
  if (provider === 'anthropic') {
    const base = (process.env.ANTHROPIC_BASE_URL ?? 'https://api.anthropic.com').replace(/\/+$/, '').replace(/\/v1\/messages$/, '');
    return {
      url: `${base}/v1/messages`,
      headers: {
        'content-type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY ?? '',
        'anthropic-version': '2023-06-01',
        // Needed for keys that are not scoped to a workspace
        ...(process.env.ANTHROPIC_WORKSPACE_ID ? { 'anthropic-workspace-id': process.env.ANTHROPIC_WORKSPACE_ID } : {}),
      } as Record<string, string>,
      body: {
        model,
        max_tokens: req.maxTokens,
        ...(temperature !== undefined ? { temperature } : {}),
        system: req.system,
        messages: [{ role: 'user', content: req.user }],
      } as Record<string, unknown>,
    };
  }
  const base = (process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/+$/, '');
  const reasoning = !acceptsTemperature('openai', model);
  return {
    url: `${base}/chat/completions`,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.OPENAI_API_KEY ?? 'ollama'}` } as Record<string, string>,
    body: {
      model,
      ...(temperature !== undefined ? { temperature } : {}),
      // OpenAI reasoning models reject max_tokens and take max_completion_tokens
      ...(reasoning ? { max_completion_tokens: req.maxTokens } : { max_tokens: req.maxTokens }),
      ...(req.json ? { response_format: { type: 'json_object' } } : {}),
      messages: [
        { role: 'system', content: req.system },
        { role: 'user', content: req.user },
      ],
    } as Record<string, unknown>,
  };
}

const SENT_PARAMS = ['temperature', 'top_p', 'top_k', 'max_tokens', 'max_completion_tokens', 'response_format'];

function httpError(provider: RealProvider, model: string, status: number, text: string, sent: Record<string, unknown>): LLMError {
  let msg = text;
  try {
    const j = JSON.parse(text);
    msg = j.error?.message ?? j.message ?? text;
  } catch {
    /* not JSON */
  }
  msg = String(msg).slice(0, 400);
  const label = provider === 'anthropic' ? 'Anthropic API' : 'OpenAI-compatible API';
  if (status === 400 || status === 422) {
    const param = SENT_PARAMS.find((p) => p in sent && msg.toLowerCase().includes(p));
    if (param)
      return new LLMError(
        `${label} rejected the parameter "${param}" for model ${model} (${status}): ${msg}` +
          (param === 'temperature' ? ' -> unset LLM_TEMPERATURE or set LLM_TEMPERATURE=none.' : ''),
        'config',
        status,
      );
    return new LLMError(`${label} ${status} (bad request, model ${model}): ${msg}`, 'config', status);
  }
  if (status === 401 || status === 403) return new LLMError(`${label} ${status}: ${msg} -> check the API key / workspace.`, 'config', status);
  if (status === 404) return new LLMError(`${label} 404: ${msg} -> check LLM_MODEL (${model}) or ANTHROPIC_WORKSPACE_ID.`, 'config', status);
  return new LLMError(`${label} ${status}: ${msg}`, 'transient', status);
}

/** One call. Retries only transient errors (network, 429, 5xx); config/output errors are thrown at once. */
export async function callLLM(req: LLMRequest): Promise<string> {
  const provider = llmProvider();
  if (!provider) throw new LLMError('LLM is not configured (.env: ANTHROPIC_API_KEY or OPENAI_API_KEY / OPENAI_BASE_URL).', 'config');
  if (provider === 'mock') {
    if (!req.mock) throw new LLMError('LLM_PROVIDER=mock, but this module has no mock model.', 'config');
    return req.mock(req);
  }
  const model = modelName(provider);
  const { url, headers, body } = buildRequest(req, provider, model);
  const maxAttempts = Number(process.env.LLM_MAX_ATTEMPTS ?? 3);

  for (let attempt = 1; ; attempt++) {
    try {
      let res: Response;
      try {
        res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
      } catch (e) {
        throw new LLMError(`Network error calling ${url}: ${(e as Error).message}`, 'transient');
      }
      if (!res.ok) throw httpError(provider, model, res.status, await res.text(), body);
      return provider === 'anthropic' ? readAnthropic(await res.json(), req.maxTokens) : readOpenAI(await res.json(), req.maxTokens);
    } catch (e) {
      if (!(e instanceof LLMError) || e.kind !== 'transient' || attempt >= maxAttempts) throw e;
      await new Promise((r) => setTimeout(r, 1_000 * attempt));
    }
  }
}

interface AnthropicResponse {
  content: { type: string; text?: string }[];
  stop_reason?: string;
  stop_details?: { category?: string | null; explanation?: string } | null;
}

function readAnthropic(data: AnthropicResponse, maxTokens: number): string {
  if (data.stop_reason === 'refusal')
    throw new LLMError(`Model refused the request (${data.stop_details?.category ?? 'no category'}).`, 'output');
  const text = data.content.filter((c) => c.type === 'text').map((c) => c.text ?? '').join('');
  if (data.stop_reason === 'max_tokens')
    throw new LLMError(`Answer was cut off at max_tokens=${maxTokens} (thinking counts toward it). Raise maxTokens for this call.`, 'output');
  return text;
}

interface OpenAIResponse {
  choices: { message: { content: string | null; refusal?: string | null }; finish_reason?: string }[];
}

function readOpenAI(data: OpenAIResponse, maxTokens: number): string {
  const choice = data.choices[0];
  if (choice?.message.refusal) throw new LLMError(`Model refused the request: ${choice.message.refusal}`, 'output');
  if (choice?.finish_reason === 'length') throw new LLMError(`Answer was cut off at max_tokens=${maxTokens}. Raise maxTokens for this call.`, 'output');
  return choice?.message.content ?? '';
}
