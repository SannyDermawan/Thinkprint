import type { Confidence, FamilyId, Item, Response, Status } from './types'
import { FAMILY_IDS } from './classify'

/**
 * Virtual students (PRD section 7). Each persona answers every Check item
 * with a fixed pattern, and states the diagnosis we expect the classifier
 * to produce. No real students were tested.
 */
export interface Persona {
  id: string
  name: string
  description: string
  deterministic: boolean
  respond: (item: Item, index: number) => Response
  expected?: {
    families: Record<FamilyId, Status>
    rightAnswers: number
    realUnderstanding: number
  }
}

const correctOption = (item: Item) => item.options.find((o) => o.correct)!.id
const wrongOption = (item: Item) => item.options.find((o) => !o.correct)!.id
const correctReason = (item: Item) => item.reasons.find((r) => r.maps_to === 'correct')!.id
const miscReason = (item: Item) => item.reasons.find((r) => r.maps_to !== 'correct')!.id

const all = (s: Status) => Object.fromEntries(FAMILY_IDS.map((f) => [f, s])) as Record<FamilyId, Status>

const expert = (item: Item, conf: Confidence = 'very'): Response => ({
  answerId: correctOption(item),
  reasonId: correctReason(item),
  confidence: conf,
})

/** Small deterministic PRNG so the "random answerer" is reproducible. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function makePersonas(checkCount: number): Persona[] {
  const rand = mulberry32(2026)
  const randomAnswers: Response[] = []
  return [
    {
      id: 'expert',
      name: 'The expert',
      description: 'Right answer, right reason, very sure on every item.',
      deterministic: true,
      respond: (item) => expert(item),
      expected: { families: all('understands'), rightAnswers: checkCount, realUnderstanding: checkCount },
    },
    {
      id: 'gambler',
      name: "Gambler's-fallacy believer",
      description: 'Understands everything except streaks: picks the "due" answer and reason, very sure.',
      deterministic: true,
      respond: (item) =>
        item.family === 'gamblers'
          ? { answerId: wrongOption(item), reasonId: miscReason(item), confidence: 'very' }
          : expert(item),
      expected: {
        families: { ...all('understands'), gamblers: 'misconception' },
        rightAnswers: checkCount - 2,
        realUnderstanding: checkCount - 2,
      },
    },
    {
      id: 'lucky',
      name: 'Lucky guesser',
      description: 'Lands on the right answer and the right reason, but says "Guessing" every time.',
      deterministic: true,
      respond: (item) => expert(item, 'guess'),
      expected: { families: all('fragile'), rightAnswers: checkCount, realUnderstanding: 0 },
    },
    {
      id: 'right_wrong_why',
      name: 'Right answers, wrong reasons',
      description: 'Chooses every right answer, but always for a misconception reason, fairly sure.',
      deterministic: true,
      respond: (item) => ({ answerId: correctOption(item), reasonId: miscReason(item), confidence: 'fairly' }),
      expected: { families: all('misconception'), rightAnswers: checkCount, realUnderstanding: 0 },
    },
    {
      id: 'doubter',
      name: 'The doubter',
      description: 'Wrong answer and a misconception reason, but honest that it is a guess.',
      deterministic: true,
      respond: (item) => ({ answerId: wrongOption(item), reasonId: miscReason(item), confidence: 'guess' }),
      expected: { families: all('unknown'), rightAnswers: 0, realUnderstanding: 0 },
    },
    {
      id: 'slipper',
      name: 'Knows the idea, slips on the answer',
      description: 'Picks the correct reason but the wrong answer, fairly sure.',
      deterministic: true,
      respond: (item) => ({ answerId: wrongOption(item), reasonId: correctReason(item), confidence: 'fairly' }),
      expected: { families: all('unknown'), rightAnswers: 0, realUnderstanding: 0 },
    },
    {
      id: 'mixed',
      name: 'Mixed profile',
      description:
        'Neglects base rates and falls for detailed stories (sure), guesses correctly on dice and coins, solid elsewhere.',
      deterministic: true,
      respond: (item) => {
        if (item.family === 'base_rate' || item.family === 'conjunction')
          return { answerId: wrongOption(item), reasonId: miscReason(item), confidence: 'fairly' }
        if (item.family === 'equiprobability') return expert(item, 'guess')
        return expert(item, 'fairly')
      },
      expected: {
        families: {
          ...all('understands'),
          base_rate: 'misconception',
          conjunction: 'misconception',
          equiprobability: 'fragile',
        },
        rightAnswers: checkCount - 4,
        realUnderstanding: checkCount - 6,
      },
    },
    {
      id: 'random',
      name: 'Random clicker',
      description: 'Picks answer, reason and confidence at random (seeded, so the run is repeatable).',
      deterministic: false,
      respond: (item, index) => {
        if (!randomAnswers[index]) {
          const conf: Confidence[] = ['guess', 'fairly', 'very']
          randomAnswers[index] = {
            answerId: item.options[Math.floor(rand() * item.options.length)].id,
            reasonId: item.reasons[Math.floor(rand() * item.reasons.length)].id,
            confidence: conf[Math.floor(rand() * 3)],
          }
        }
        return randomAnswers[index]
      },
    },
  ]
}
