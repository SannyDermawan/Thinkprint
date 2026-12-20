import { CHECK_ITEMS, itemById } from './bank'
import { summarize } from './classify'
import type { SavedState } from './store'
import type { Response } from './types'

/**
 * Responses used for the diagnosis. The AI reading of a free-text explanation
 * only changes an item when the student confirmed it (PRD 6.5A): the chosen
 * reason is then swapped for the reason that matches the confirmed idea.
 */
export function effectiveResponses(s: SavedState): Record<string, Response> {
  const out: Record<string, Response> = { ...s.responses }
  for (const [itemId, label] of Object.entries(s.confirmed)) {
    const r = out[itemId]
    if (!r) continue
    const reason = itemById(itemId).reasons.find((x) => x.maps_to === label)
    if (reason) out[itemId] = { ...r, reasonId: reason.id }
  }
  return out
}

export function checkSummary(s: SavedState) {
  return summarize(CHECK_ITEMS, effectiveResponses(s))
}
