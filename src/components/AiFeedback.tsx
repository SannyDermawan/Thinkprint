import { familyById } from '../lib/bank'
import { RESTING_TEXT } from '../lib/ai'
import type { AiReading } from '../lib/store'
import type { FamilyId, Item, Response } from '../lib/types'

export function labelName(label: string) {
  if (label === 'correct') return 'the correct idea'
  if (label === 'other') return 'something we could not match'
  return `${familyById(label as FamilyId)?.name ?? label}`
}

function highlight(text: string, evidence: string) {
  if (!evidence) return <>“{text}”</>
  const i = text.toLowerCase().indexOf(evidence.toLowerCase())
  if (i < 0) return <>“{text}”</>
  return (
    <>
      “{text.slice(0, i)}
      <mark className="ev">{text.slice(i, i + evidence.length)}</mark>
      {text.slice(i + evidence.length)}”
    </>
  )
}

/** "Your words match your choice" vs "Your words suggest a different idea" (PRD 6.5A). */
export function AiFeedback({ item, response, text, ai, loading }: { item: Item; response: Response; text: string; ai: AiReading | 'resting' | null; loading?: boolean }) {
  if (loading) {
    return (
      <div className="ai-box rest" aria-live="polite">
        <span className="tag">AI is reading your words…</span>
        “{text}”
      </div>
    )
  }
  if (!ai) return null
  if (ai === 'resting') {
    return (
      <div className="ai-box rest" aria-live="polite">
        <span className="tag">AI feedback</span>
        {RESTING_TEXT}
      </div>
    )
  }
  const chosen = item.reasons.find((r) => r.id === response.reasonId)?.maps_to
  const match = ai.label === chosen
  if (ai.label === 'other') {
    return (
      <div className="ai-box rest" aria-live="polite">
        <span className="tag">AI feedback</span>
        {ai.feedback || 'We could not match your words to one idea. Your choices above still count.'}
      </div>
    )
  }
  return (
    <div className={`ai-box ${match ? 'match' : 'diff'}`} aria-live="polite">
      <span className="tag">{match ? 'Your words match your choice' : `Your words suggest a different idea: ${labelName(ai.label)}`}</span>
      <p style={{ margin: '4px 0 8px' }}>{highlight(text, ai.evidence)}</p>
      <p>{ai.feedback}</p>
    </div>
  )
}
