/**
 * Minimal Groq client (OpenAI-compatible chat completions).
 * Models: openai/gpt-oss-20b first, openai/gpt-oss-120b if the first is rate-limited
 * or failing. Whole call must finish within the deadline (8 s, PRD 6.5); otherwise
 * the caller falls back to "AI feedback is resting".
 * The API key is read from process.env.GROQ_API_KEY and never logged or returned.
 */
export const MODELS = ['openai/gpt-oss-20b', 'openai/gpt-oss-120b'] as const
const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions'
export const DEADLINE_MS = 8000

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface GroqOptions {
  messages: ChatMessage[]
  jsonSchema?: { name: string; schema: Record<string, unknown> }
  maxTokens: number
  deadlineMs?: number
  fetchImpl?: typeof fetch
}

export type GroqOutcome =
  | { ok: true; content: string; model: string }
  | { ok: false; reason: 'no_key' | 'timeout' | 'rate_limited' | 'error' }

export async function callGroq(opts: GroqOptions): Promise<GroqOutcome> {
  const key = process.env.GROQ_API_KEY
  if (!key) return { ok: false, reason: 'no_key' }
  const doFetch = opts.fetchImpl ?? fetch
  const deadline = Date.now() + (opts.deadlineMs ?? DEADLINE_MS)
  let last: 'timeout' | 'rate_limited' | 'error' = 'error'

  for (const model of MODELS) {
    const remaining = deadline - Date.now()
    if (remaining < 500) {
      last = 'timeout'
      break
    }
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), remaining)
    try {
      const body: Record<string, unknown> = {
        model,
        messages: opts.messages,
        temperature: 0.2,
        max_completion_tokens: opts.maxTokens,
        reasoning_effort: 'low',
      }
      if (opts.jsonSchema) {
        body.response_format = {
          type: 'json_schema',
          json_schema: { name: opts.jsonSchema.name, strict: true, schema: opts.jsonSchema.schema },
        }
      }
      const res = await doFetch(ENDPOINT, {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      })
      if (res.status === 429) {
        last = 'rate_limited'
        continue
      }
      if (!res.ok) {
        last = 'error'
        continue
      }
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
      const content = data.choices?.[0]?.message?.content
      if (typeof content !== 'string' || !content.trim()) {
        last = 'error'
        continue
      }
      return { ok: true, content, model }
    } catch (e) {
      last = (e as Error)?.name === 'AbortError' ? 'timeout' : 'error'
      if (last === 'timeout') break
    } finally {
      clearTimeout(timer)
    }
  }
  return { ok: false, reason: last }
}
