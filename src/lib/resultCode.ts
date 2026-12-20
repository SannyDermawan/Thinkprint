import type { Confidence, Item, Response } from './types'

/**
 * Result codes are short strings a student can paste to a teacher.
 * Format: "TP1-" + one base64url character per Check item, in bank order.
 * Each character packs answer index (2 bits), reason index (2 bits) and
 * confidence index (2 bits): value = a << 4 | r << 2 | c.
 * "_" (63) means "not answered" (c = 3 is never a valid confidence).
 * No personal data is stored in the code.
 */
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const CONFIDENCES: Confidence[] = ['guess', 'fairly', 'very']
export const CODE_PREFIX = 'TP1-'
const EMPTY = 63

export function encodeResult(items: Item[], responses: Record<string, Response>): string {
  let out = ''
  for (const item of items) {
    const r = responses[item.id]
    if (!r) {
      out += ALPHABET[EMPTY]
      continue
    }
    const a = item.options.findIndex((o) => o.id === r.answerId)
    const re = item.reasons.findIndex((x) => x.id === r.reasonId)
    const c = CONFIDENCES.indexOf(r.confidence)
    if (a < 0 || a > 3 || re < 0 || re > 3 || c < 0) throw new Error(`Cannot encode ${item.id}`)
    out += ALPHABET[(a << 4) | (re << 2) | c]
  }
  return CODE_PREFIX + out
}

export function decodeResult(items: Item[], code: string): Record<string, Response> {
  const clean = code.trim()
  if (!clean.startsWith(CODE_PREFIX)) throw new Error('Code must start with TP1-')
  const body = clean.slice(CODE_PREFIX.length)
  if (body.length !== items.length) {
    throw new Error(`Code should have ${items.length} characters after TP1-, found ${body.length}`)
  }
  const responses: Record<string, Response> = {}
  items.forEach((item, i) => {
    const v = ALPHABET.indexOf(body[i])
    if (v < 0) throw new Error(`Unexpected character "${body[i]}"`)
    if (v === EMPTY) return
    const a = v >> 4
    const re = (v >> 2) & 3
    const c = v & 3
    const option = item.options[a]
    const reason = item.reasons[re]
    const confidence = CONFIDENCES[c]
    if (!option || !reason || !confidence) throw new Error(`Character ${i + 1} doesn't match question ${i + 1}`)
    responses[item.id] = { answerId: option.id, reasonId: reason.id, confidence }
  })
  return responses
}
