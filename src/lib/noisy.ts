import { classifyItem, FAMILY_IDS, summarize } from './classify'
import type { Persona } from './personas'
import type { Confidence, FamilyId, Item, Response, Status } from './types'

/**
 * Noisy virtual students. Each one starts from a designed persona and then, on
 * every question, each of the three clicks can go astray with probability `noise`:
 * the answer lands on another option, the reason lands on another reason, and
 * the confidence slips one step (guess ↔ fairly ↔ very). Seeded, so every run
 * gives the same numbers. Still simulated students, not real ones.
 */
export function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const CONF: Confidence[] = ['guess', 'fairly', 'very']

function other<T>(list: T[], current: T, rand: () => number): T {
  const rest = list.filter((x) => x !== current)
  return rest[Math.floor(rand() * rest.length)]
}

export function noisyResponse(clean: Response, item: Item, noise: number, rand: () => number): Response {
  const r = { ...clean }
  if (rand() < noise) r.answerId = other(item.options.map((o) => o.id), r.answerId, rand)
  if (rand() < noise) r.reasonId = other(item.reasons.map((x) => x.id), r.reasonId, rand)
  if (rand() < noise) {
    const i = CONF.indexOf(r.confidence)
    const step = i === 0 ? 1 : i === 2 ? -1 : rand() < 0.5 ? -1 : 1
    r.confidence = CONF[i + step]
  }
  return r
}

export interface StabilityRow {
  persona: string
  noise: number
  students: number
  familyAgreement: number // share of family statuses equal to the designed ones
  exactProfile: number // share of students whose six statuses all match
  missedMisconception: number | null // designed misconception families not flagged
  falseMisconception: number // designed non-misconception families flagged as misconception
  falseAfterRecheck: number // ...and still flagged after the family's re-check question (answered with the same noise)
  trueConfirmedByRecheck: number | null // designed misconceptions that the re-check flags again
}

export function stability(
  persona: Persona,
  items: Item[],
  noise: number,
  students: number,
  seed: number,
  recheckFor?: (f: FamilyId) => Item,
): StabilityRow {
  const expected = persona.expected!.families
  const rand = mulberry32(seed)
  let agree = 0
  let exact = 0
  let missed = 0
  let miscTotal = 0
  let falseMisc = 0
  let otherTotal = 0
  let falseAfter = 0
  let trueConfirmed = 0
  let trueFlagged = 0
  for (let s = 0; s < students; s++) {
    const responses = Object.fromEntries(items.map((item, i) => [item.id, noisyResponse(persona.respond(item, i), item, noise, rand)]))
    const got = summarize(items, responses).families as Record<FamilyId, Status>
    let all = true
    for (const f of FAMILY_IDS) {
      if (got[f] === expected[f]) agree++
      else all = false
      const recheckSays = () => {
        if (!recheckFor) return 'misconception'
        const item = recheckFor(f)
        return classifyItem(item, noisyResponse(persona.respond(item, -1), item, noise, rand)).status
      }
      if (expected[f] === 'misconception') {
        miscTotal++
        if (got[f] !== 'misconception') missed++
        else {
          trueFlagged++
          if (recheckSays() === 'misconception') trueConfirmed++
        }
      } else {
        otherTotal++
        if (got[f] === 'misconception') {
          falseMisc++
          if (recheckSays() === 'misconception') falseAfter++
        }
      }
    }
    if (all) exact++
  }
  return {
    persona: persona.name,
    noise,
    students,
    familyAgreement: agree / (students * FAMILY_IDS.length),
    exactProfile: exact / students,
    missedMisconception: miscTotal ? missed / miscTotal : null,
    falseMisconception: otherTotal ? falseMisc / otherTotal : 0,
    falseAfterRecheck: otherTotal ? falseAfter / otherTotal : 0,
    trueConfirmedByRecheck: trueFlagged ? trueConfirmed / trueFlagged : null,
  }
}

export const NOISE_LEVELS = [0, 0.05, 0.1, 0.2]
export const STUDENTS_PER_PERSONA = 100

/** Every designed persona × every noise level, 100 seeded students each. */
export function stabilityTable(personas: Persona[], items: Item[], recheckFor: (f: FamilyId) => Item): StabilityRow[] {
  const designed = personas.filter((p) => p.deterministic && p.expected)
  const rows: StabilityRow[] = []
  NOISE_LEVELS.forEach((noise, li) => {
    designed.forEach((p, pi) => rows.push(stability(p, items, noise, STUDENTS_PER_PERSONA, 7001 + li * 101 + pi * 13, recheckFor)))
  })
  return rows
}

/** Pools the rows of one noise level, weighting by the number of families each figure counts. */
export function pooled(rows: StabilityRow[], personas: Persona[], noise: number) {
  const at = rows.filter((r) => r.noise === noise)
  const byName = new Map(personas.map((p) => [p.name, p]))
  let fam = 0, agree = 0, students = 0, exact = 0
  let miscF = 0, missed = 0, confirmed = 0, flagged = 0
  let otherF = 0, falseM = 0, falseAfter = 0
  for (const r of at) {
    const exp = byName.get(r.persona)!.expected!.families
    const m = FAMILY_IDS.filter((f) => exp[f] === 'misconception').length * r.students
    const o = FAMILY_IDS.length * r.students - m
    fam += FAMILY_IDS.length * r.students
    agree += r.familyAgreement * FAMILY_IDS.length * r.students
    students += r.students
    exact += r.exactProfile * r.students
    miscF += m
    missed += (r.missedMisconception ?? 0) * m
    const fl = m - (r.missedMisconception ?? 0) * m
    flagged += fl
    confirmed += (r.trueConfirmedByRecheck ?? 0) * fl
    otherF += o
    falseM += r.falseMisconception * o
    falseAfter += r.falseAfterRecheck * o
  }
  return {
    noise,
    students,
    familyAgreement: agree / fam,
    exactProfile: exact / students,
    missedMisconception: missed / miscF,
    falseMisconception: falseM / otherF,
    falseAfterRecheck: falseAfter / otherF,
    trueConfirmedByRecheck: confirmed / flagged,
  }
}
