import { describe, expect, it } from 'vitest'
import { classifyItem, combineStatuses, summarize } from '../src/lib/classify'
import { CHECK_ITEMS, FAMILIES, ITEMS, RECHECK_ITEMS, SOURCES } from '../src/lib/bank'
import { decodeResult, encodeResult } from '../src/lib/resultCode'
import type { Item } from '../src/lib/types'

const item = ITEMS.find((i) => i.id === 'gf1') as Item
// gf1: option b correct; r2 correct reason; r1 and r3 map to gamblers.

describe('PRD table 6.2: every row', () => {
  const cases: Array<[string, string, string, 'guess' | 'fairly' | 'very', string, boolean]> = [
    // label, answer, reason, confidence, expected status, right-answer-wrong-reason
    ['right + right + fairly sure → Understands', 'b', 'r2', 'fairly', 'understands', false],
    ['right + right + very sure → Understands', 'b', 'r2', 'very', 'understands', false],
    ['right + right + guessing → Fragile', 'b', 'r2', 'guess', 'fragile', false],
    ['right + misconception + guessing → Misconception (right answer, wrong reason)', 'b', 'r1', 'guess', 'misconception', true],
    ['right + misconception + fairly sure → Misconception (right answer, wrong reason)', 'b', 'r3', 'fairly', 'misconception', true],
    ['right + misconception + very sure → Misconception (right answer, wrong reason)', 'b', 'r1', 'very', 'misconception', true],
    ['wrong + misconception + fairly sure → Misconception', 'a', 'r1', 'fairly', 'misconception', false],
    ['wrong + misconception + very sure → Misconception', 'c', 'r3', 'very', 'misconception', false],
    ['wrong + misconception + guessing → Not yet known', 'a', 'r1', 'guess', 'unknown', false],
    ['wrong + right reason + guessing → Not yet known', 'c', 'r2', 'guess', 'unknown', false],
    ['wrong + right reason + fairly sure → Not yet known', 'a', 'r2', 'fairly', 'unknown', false],
    ['wrong + right reason + very sure → Not yet known', 'c', 'r2', 'very', 'unknown', false],
  ]
  for (const [label, answerId, reasonId, confidence, status, rawr] of cases) {
    it(label, () => {
      const r = classifyItem(item, { answerId, reasonId, confidence })
      expect(r.status).toBe(status)
      expect(r.rightAnswerWrongReason).toBe(rawr)
      if (status === 'misconception') expect(r.misconception).toBe('gamblers')
      else expect(r.misconception).toBeNull()
    })
  }

  it('rejects ids that do not exist', () => {
    expect(() => classifyItem(item, { answerId: 'z', reasonId: 'r1', confidence: 'very' })).toThrow()
  })
})

describe('family status combines with priority Misconception > Not yet known > Fragile > Understands', () => {
  it.each([
    [['understands', 'understands'], 'understands'],
    [['understands', 'fragile'], 'fragile'],
    [['fragile', 'unknown'], 'unknown'],
    [['unknown', 'misconception'], 'misconception'],
    [['misconception', 'understands'], 'misconception'],
    [[], null],
  ] as const)('%j → %s', (input, expected) => {
    expect(combineStatuses([...input])).toBe(expected)
  })

  it('counts right answers vs real understanding', () => {
    const responses = Object.fromEntries(
      CHECK_ITEMS.map((i, idx) => [
        i.id,
        {
          answerId: i.options.find((o) => o.correct)!.id,
          reasonId: idx % 2 === 0 ? i.reasons.find((r) => r.maps_to === 'correct')!.id : i.reasons.find((r) => r.maps_to !== 'correct')!.id,
          confidence: 'very' as const,
        },
      ]),
    )
    const s = summarize(CHECK_ITEMS, responses)
    expect(s.rightAnswers).toBe(12)
    expect(s.realUnderstanding).toBe(6)
    expect(s.rightAnswerWrongReason).toHaveLength(6)
  })
})

describe('item bank integrity', () => {
  it('has 12 Check items and 6 re-check items, 2 + 1 per family', () => {
    expect(CHECK_ITEMS).toHaveLength(12)
    expect(RECHECK_ITEMS).toHaveLength(6)
    for (const f of FAMILIES) {
      expect(CHECK_ITEMS.filter((i) => i.family === f.id)).toHaveLength(2)
      expect(RECHECK_ITEMS.filter((i) => i.family === f.id)).toHaveLength(1)
    }
  })
  it.each(ITEMS.map((i) => [i.id, i]))('%s is well formed', (_id, it_) => {
    const i = it_ as Item
    expect(i.options.length).toBeGreaterThanOrEqual(3)
    expect(i.options.length).toBeLessThanOrEqual(4)
    expect(i.reasons.length).toBeGreaterThanOrEqual(3)
    expect(i.reasons.length).toBeLessThanOrEqual(4)
    expect(i.options.filter((o) => o.correct)).toHaveLength(1)
    expect(i.reasons.filter((r) => r.maps_to === 'correct')).toHaveLength(1)
    for (const r of i.reasons) {
      expect(['correct', ...FAMILIES.map((f) => f.id)]).toContain(r.maps_to)
      expect(SOURCES[r.source]).toBeTruthy()
    }
  })
})

describe('result code', () => {
  it('round-trips every possible response pattern', () => {
    const responses = Object.fromEntries(
      CHECK_ITEMS.map((i, idx) => [
        i.id,
        {
          answerId: i.options[idx % i.options.length].id,
          reasonId: i.reasons[(idx + 1) % i.reasons.length].id,
          confidence: (['guess', 'fairly', 'very'] as const)[idx % 3],
        },
      ]),
    )
    const code = encodeResult(CHECK_ITEMS, responses)
    expect(code).toMatch(/^TP1-[A-Za-z0-9_-]{12}$/)
    expect(decodeResult(CHECK_ITEMS, code)).toEqual(responses)
  })
  it('keeps unanswered items empty', () => {
    const code = encodeResult(CHECK_ITEMS, {})
    expect(code).toBe('TP1-' + '_'.repeat(12))
    expect(decodeResult(CHECK_ITEMS, code)).toEqual({})
  })
  it('rejects malformed codes', () => {
    expect(() => decodeResult(CHECK_ITEMS, 'XX1-AAAA')).toThrow()
    expect(() => decodeResult(CHECK_ITEMS, 'TP1-AAA')).toThrow()
    expect(() => decodeResult(CHECK_ITEMS, 'TP1-' + '/'.repeat(12))).toThrow()
  })
})
