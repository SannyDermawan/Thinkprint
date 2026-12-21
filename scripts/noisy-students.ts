/**
 * Writes docs/NOISY-STUDENTS.md from the seeded noisy-student simulation.
 * Usage: npx tsx scripts/noisy-students.ts
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { CHECK_ITEMS, recheckFor } from '../src/lib/bank'
import { makePersonas } from '../src/lib/personas'
import { NOISE_LEVELS, pooled, stabilityTable } from '../src/lib/noisy'

const root = fileURLToPath(new URL('..', import.meta.url))
const personas = makePersonas(CHECK_ITEMS.length)
const rows = stabilityTable(personas, CHECK_ITEMS, recheckFor)
const pct = (x: number | null) => (x === null ? '–' : `${(100 * x).toFixed(1)}%`)

const md = [
  '# Noisy virtual students',
  '',
  'The 7 designed virtual students always click the same way, so they prove the rules but not that the diagnosis survives real, messy clicking. Here each designed student is copied 100 times per noise level. On every question, each of the three clicks can go astray with the given chance: the answer lands on another option, the reason on another reason, and the confidence slips one step (guess ↔ fairly ↔ very). 4 noise levels × 7 personas × 100 = 2,800 simulated students. The random numbers are seeded, so every run gives the same table (`npx tsx scripts/noisy-students.ts`, checked by `tests/noisy.test.ts`).',
  '',
  'These are still simulated students, not real ones. Real students are not random in the same way.',
  '',
  '## All 700 students per noise level',
  '',
  '| Noise per click | Families diagnosed as designed | Students with all 6 exactly right | Real misconceptions missed | False misconception flags | False flags left after the re-check | Real misconceptions the re-check confirms |',
  '|---|---|---|---|---|---|---|',
  ...NOISE_LEVELS.map((n) => {
    const p = pooled(rows, personas, n)
    return `| ${n * 100}% | ${pct(p.familyAgreement)} | ${pct(p.exactProfile)} | ${pct(p.missedMisconception)} | ${pct(p.falseMisconception)} | ${pct(p.falseAfterRecheck)} | ${pct(p.trueConfirmedByRecheck)} |`
  }),
  '',
  'How to read it: at 5% noise a student makes at least one slip on about 1 question in 7. "False misconception flags" counts families that were designed as Understands, Fragile or Not yet known but came out as Misconception. "After the re-check" answers that family\'s re-check question in Explore with the same noise and counts the flag only if the re-check says Misconception too.',
  '',
  '## By persona',
  '',
  '| Persona | Noise | Families as designed | All 6 right | Misconceptions missed | False flags | False flags after re-check |',
  '|---|---|---|---|---|---|---|',
  ...rows.filter((r) => r.noise > 0).map((r) => `| ${r.persona} | ${r.noise * 100}% | ${pct(r.familyAgreement)} | ${pct(r.exactProfile)} | ${pct(r.missedMisconception)} | ${pct(r.falseMisconception)} | ${pct(r.falseAfterRecheck)} |`),
  '',
  '## What this tells us',
  '',
  '- **Real misconceptions are hard to lose.** A student who truly holds a misconception still gets flagged almost every time, because both questions in the family point the same way.',
  '- **False alarms grow with noise.** One slipped reason on a right answer is enough to mark the family Misconception, because the rule table treats a right answer with a wrong reason as a misconception and the worst status in a family wins. With only two questions per family, the check alone cannot tell a slip from a belief.',
  '- **The re-check is the safeguard.** Most false alarms do not survive the fresh re-check question in Explore, while most real misconceptions do. That is why Thinkprint shows Before → After instead of treating one check as final, and why the result page sends the student to a simulation rather than giving a grade.',
  '',
].join('\n')
writeFileSync(root + 'docs/NOISY-STUDENTS.md', md)
console.log(md)
