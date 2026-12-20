import type { FamilyId, Item, ItemResult, Response, Status } from './types'

/**
 * Per-item classification, PRD table 6.2 (no AI involved).
 *
 * | Answer | Reason            | Confidence     | Status                                   |
 * |--------|-------------------|----------------|------------------------------------------|
 * | right  | right             | fairly / very  | understands                              |
 * | right  | right             | guess          | fragile                                  |
 * | right  | misconception X   | any            | misconception X (right answer, wrong why)|
 * | wrong  | misconception X   | fairly / very  | misconception X                          |
 * | wrong  | any               | guess          | unknown (not yet known)                  |
 * | wrong  | right             | any            | unknown (knows the idea, slipped)        |
 */
export function classifyItem(item: Item, r: Response): ItemResult {
  const option = item.options.find((o) => o.id === r.answerId)
  const reason = item.reasons.find((x) => x.id === r.reasonId)
  if (!option || !reason) {
    throw new Error(`Invalid response for item ${item.id}`)
  }
  const answerCorrect = option.correct
  const reasonCorrect = reason.maps_to === 'correct'
  const guessing = r.confidence === 'guess'

  let status: Status
  let misconception: FamilyId | null = null
  let rightAnswerWrongReason = false

  if (answerCorrect && reasonCorrect) {
    status = guessing ? 'fragile' : 'understands'
  } else if (answerCorrect && !reasonCorrect) {
    status = 'misconception'
    misconception = reason.maps_to as FamilyId
    rightAnswerWrongReason = true
  } else if (reasonCorrect || guessing) {
    status = 'unknown'
  } else {
    status = 'misconception'
    misconception = reason.maps_to as FamilyId
  }

  return {
    itemId: item.id,
    status,
    family: misconception ?? item.family,
    misconception,
    answerCorrect,
    reasonCorrect,
    rightAnswerWrongReason,
  }
}

/** Priority when combining several items of one family: Misconception > Not yet known > Fragile > Understands. */
export const STATUS_PRIORITY: Record<Status, number> = {
  misconception: 3,
  unknown: 2,
  fragile: 1,
  understands: 0,
}

export function combineStatuses(statuses: Status[]): Status | null {
  if (statuses.length === 0) return null
  return statuses.reduce((worst, s) => (STATUS_PRIORITY[s] > STATUS_PRIORITY[worst] ? s : worst))
}

export interface Summary {
  total: number
  rightAnswers: number
  realUnderstanding: number
  families: Record<FamilyId, Status | null>
  results: ItemResult[]
  rightAnswerWrongReason: ItemResult[]
}

export const FAMILY_IDS: FamilyId[] = [
  'gamblers',
  'representativeness',
  'equiprobability',
  'small_numbers',
  'base_rate',
  'conjunction',
]

export function summarize(items: Item[], responses: Record<string, Response>): Summary {
  const results: ItemResult[] = []
  for (const item of items) {
    const r = responses[item.id]
    if (r) results.push(classifyItem(item, r))
  }
  const families = {} as Record<FamilyId, Status | null>
  for (const f of FAMILY_IDS) {
    families[f] = combineStatuses(results.filter((x) => x.family === f).map((x) => x.status))
  }
  return {
    total: items.length,
    rightAnswers: results.filter((x) => x.answerCorrect).length,
    realUnderstanding: results.filter((x) => x.status === 'understands').length,
    families,
    results,
    rightAnswerWrongReason: results.filter((x) => x.rightAnswerWrongReason),
  }
}
