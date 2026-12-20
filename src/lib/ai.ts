import type { AiReading } from './store'

/**
 * Client side of the AI features. Any failure (network, timeout, rate limit,
 * no key on the server) becomes "resting" so the UI can show
 * "AI feedback is resting — your diagnosis still works" instead of an error.
 */
const CLIENT_TIMEOUT_MS = 9500

async function postJson(path: string, body: unknown): Promise<Record<string, unknown> | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS)
  try {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
    if (!res.ok) return null
    return (await res.json()) as Record<string, unknown>
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

export async function explain(itemId: string, text: string): Promise<AiReading | 'resting'> {
  const data = await postJson('/api/explain', { itemId, text })
  if (!data || data.ok !== true || typeof data.result !== 'object' || !data.result) return 'resting'
  const r = data.result as Record<string, unknown>
  if (typeof r.label !== 'string' || typeof r.feedback !== 'string') return 'resting'
  return { label: r.label, evidence: typeof r.evidence === 'string' ? r.evidence : '', feedback: r.feedback }
}

export interface TutorMessage {
  role: 'user' | 'assistant'
  content: string
}

export async function askTutor(family: string, messages: TutorMessage[]): Promise<string | 'resting'> {
  const data = await postJson('/api/tutor', { family, messages: messages.slice(-6) })
  if (!data || data.ok !== true || typeof data.reply !== 'string') return 'resting'
  return data.reply
}

export const RESTING_TEXT = 'AI feedback is resting — your diagnosis still works.'
