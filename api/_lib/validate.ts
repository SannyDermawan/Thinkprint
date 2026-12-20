export const EXPLAIN_MAX_CHARS = 300
export const TUTOR_MAX_CHARS = 400
export const TUTOR_MAX_MESSAGES = 6

export interface ExplainResult {
  label: string
  evidence: string
  confidence: number
  feedback: string
}

const norm = (s: string) => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ').trim()

/** True when `evidence` really appears in the student's text (case and spacing ignored). */
export function evidenceInText(evidence: string, text: string): boolean {
  const e = norm(evidence).replace(/^["'.,\s]+|["'.,\s]+$/g, '')
  if (e.length < 2) return false
  return norm(text).includes(e)
}

/**
 * Server-side validation of the model's JSON (PRD 6.5A):
 * - label must be one of the allowed ids, else "other";
 * - evidence must be a real quote from the student's text, else label becomes "other";
 * - confidence is clamped to 0..1; feedback is trimmed and length-capped.
 */
export function validateExplain(raw: unknown, studentText: string, allowed: string[]): ExplainResult {
  const fallback: ExplainResult = { label: 'other', evidence: '', confidence: 0, feedback: '' }
  if (!raw || typeof raw !== 'object') return fallback
  const r = raw as Record<string, unknown>
  let label = typeof r.label === 'string' ? r.label.trim() : 'other'
  const evidence = typeof r.evidence === 'string' ? r.evidence.trim().slice(0, 200) : ''
  let confidence = typeof r.confidence === 'number' && Number.isFinite(r.confidence) ? r.confidence : 0
  confidence = Math.min(1, Math.max(0, confidence))
  let feedback = typeof r.feedback === 'string' ? r.feedback.replace(/\s+/g, ' ').trim() : ''
  if (feedback.length > 320) feedback = feedback.slice(0, 317).replace(/\s+\S*$/, '') + '…'
  if (/\bwrong\b/i.test(feedback)) feedback = feedback.replace(/\bwrong\b/gi, 'not quite right')

  if (!allowed.includes(label)) label = 'other'
  if (label !== 'other' && !evidenceInText(evidence, studentText)) {
    return { label: 'other', evidence: '', confidence: 0, feedback }
  }
  return { label, evidence: label === 'other' ? '' : evidence, confidence, feedback }
}

export function cleanText(s: unknown, max: number): string | null {
  if (typeof s !== 'string') return null
  // Drop control characters, keep normal punctuation and line breaks.
  const t = s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim()
  if (!t || t.length > max) return null
  return t
}
