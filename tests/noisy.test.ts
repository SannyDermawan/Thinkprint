import { describe, expect, it } from 'vitest'
import { CHECK_ITEMS, recheckFor } from '../src/lib/bank'
import { makePersonas } from '../src/lib/personas'
import { NOISE_LEVELS, pooled, stabilityTable } from '../src/lib/noisy'

// Noisy virtual students: each designed persona × 100 seeded students per noise level.
// "Noise" = chance that each click (answer, reason, confidence) lands somewhere else.
const personas = makePersonas(CHECK_ITEMS.length)
const rows = stabilityTable(personas, CHECK_ITEMS, recheckFor)
const pool = Object.fromEntries(NOISE_LEVELS.map((n) => [n, pooled(rows, personas, n)]))

describe('noisy virtual students (seeded, still simulated)', () => {
  it('runs 700 students per noise level', () => {
    for (const n of NOISE_LEVELS) expect(pool[n].students).toBe(700)
  })

  it('with no noise every student gets exactly the designed diagnosis', () => {
    expect(pool[0].exactProfile).toBe(1)
    expect(pool[0].falseMisconception).toBe(0)
  })

  it('a real misconception is almost never missed, even with 20% noise', () => {
    for (const n of NOISE_LEVELS) expect(pool[n].missedMisconception).toBeLessThanOrEqual(0.05)
  })

  it('agreement falls as noise grows (two questions per family, worst status wins)', () => {
    for (let i = 1; i < NOISE_LEVELS.length; i++)
      expect(pool[NOISE_LEVELS[i]].familyAgreement).toBeLessThan(pool[NOISE_LEVELS[i - 1]].familyAgreement)
  })

  it('the re-check question clears most false alarms and keeps most real misconceptions', () => {
    for (const n of NOISE_LEVELS.slice(1)) {
      expect(pool[n].falseAfterRecheck).toBeLessThan(pool[n].falseMisconception / 3)
      expect(pool[n].trueConfirmedByRecheck).toBeGreaterThan(0.8)
    }
  })

  it('same seed, same numbers', () => {
    const again = pooled(stabilityTable(personas, CHECK_ITEMS, recheckFor), personas, 0.05)
    expect(again).toEqual(pool[0.05])
  })
})
