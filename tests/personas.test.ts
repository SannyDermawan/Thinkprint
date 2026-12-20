import { describe, expect, it } from 'vitest'
import { FAMILY_IDS, summarize } from '../src/lib/classify'
import { CHECK_ITEMS } from '../src/lib/bank'
import { makePersonas } from '../src/lib/personas'

const personas = makePersonas(CHECK_ITEMS.length)

function run(p: (typeof personas)[number]) {
  const responses = Object.fromEntries(CHECK_ITEMS.map((item, i) => [item.id, p.respond(item, i)]))
  return summarize(CHECK_ITEMS, responses)
}

describe('virtual students (PRD section 7)', () => {
  const rows: string[] = []
  let matched = 0
  const deterministic = personas.filter((p) => p.deterministic)

  for (const p of personas) {
    it(p.name, () => {
      const s = run(p)
      const got = FAMILY_IDS.map((f) => s.families[f]).join(',')
      if (p.expected) {
        const want = FAMILY_IDS.map((f) => p.expected!.families[f]).join(',')
        const ok =
          got === want &&
          s.rightAnswers === p.expected.rightAnswers &&
          s.realUnderstanding === p.expected.realUnderstanding
        if (ok) matched++
        rows.push(
          `| ${p.name} | ${p.expected.rightAnswers}/${p.expected.realUnderstanding} · ${want} | ${s.rightAnswers}/${s.realUnderstanding} · ${got} | ${ok ? 'match' : 'MISMATCH'} |`,
        )
        expect(got).toBe(want)
        expect(s.rightAnswers).toBe(p.expected.rightAnswers)
        expect(s.realUnderstanding).toBe(p.expected.realUnderstanding)
      } else {
        rows.push(`| ${p.name} | (not deterministic) | ${s.rightAnswers}/${s.realUnderstanding} · ${got} | sanity only |`)
        expect(s.realUnderstanding).toBeLessThanOrEqual(s.rightAnswers)
        for (const f of FAMILY_IDS) expect(s.families[f]).not.toBeNull()
      }
    })
  }

  it('prints the expected-vs-actual table', () => {
    console.log(
      [
        '',
        `Family order: ${FAMILY_IDS.join(', ')}`,
        '| Persona | Expected (right/real · families) | Actual | Result |',
        '|---|---|---|---|',
        ...rows,
        `Deterministic personas matched: ${matched}/${deterministic.length}`,
      ].join('\n'),
    )
    expect(matched).toBe(deterministic.length)
  })
})
