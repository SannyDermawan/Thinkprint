/**
 * AI accuracy evaluation (PRD section 7.3).
 * Sends every labelled explanation in src/content/ai-eval.json to a deployed
 * /api/explain and reports accuracy, a confusion matrix and failures.
 *
 * Usage:  npx tsx scripts/eval-ai.ts https://<your-deployment>.vercel.app
 * No API key is needed here: the key stays in Vercel's environment variables.
 * The script waits between requests to respect Groq's ~10 requests/minute and
 * the app's own 20-per-10-minutes limit, so a full run takes about 15 minutes.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const base = process.argv[2]?.replace(/\/$/, '')
if (!base) {
  console.error('Usage: npx tsx scripts/eval-ai.ts <base-url>')
  process.exit(1)
}
const root = fileURLToPath(new URL('..', import.meta.url))
const { cases } = JSON.parse(readFileSync(root + 'src/content/ai-eval.json', 'utf8')) as {
  cases: { id: string; itemId: string; label: string; text: string }[]
}
const LABELS = ['gamblers', 'representativeness', 'equiprobability', 'small_numbers', 'base_rate', 'conjunction', 'correct', 'other']
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

interface Row { id: string; expected: string; got: string; evidence: string; text: string }
const rows: Row[] = []
let resting = 0

for (const c of cases) {
  let got = ''
  let evidence = ''
  for (let attempt = 0; attempt < 8 && !got; attempt++) {
    const res = await fetch(`${base}/api/explain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId: c.itemId, text: c.text }),
    })
    if (res.status === 429) {
      console.log(`  ${c.id}: app rate limit, waiting 60 s`)
      await sleep(60_000)
      continue
    }
    const body = (await res.json()) as { ok: boolean; reason?: string; result?: { label: string; evidence: string } }
    if (body.ok && body.result) {
      got = body.result.label
      evidence = body.result.evidence
    } else {
      console.log(`  ${c.id}: AI resting (${body.reason}), waiting 30 s`)
      await sleep(30_000)
    }
  }
  if (!got) {
    got = 'RESTING'
    resting++
  }
  rows.push({ id: c.id, expected: c.label, got, evidence, text: c.text })
  console.log(`${c.id} expected=${c.label} got=${got}${got === c.label ? '' : '  ✗'}`)
  await sleep(7_000)
}

const scored = rows.filter((r) => r.got !== 'RESTING')
const correct = scored.filter((r) => r.got === r.expected).length
const misconOnly = scored.filter((r) => !['correct', 'other'].includes(r.expected))
const misconHit = misconOnly.filter((r) => r.got === r.expected).length

const matrix: Record<string, Record<string, number>> = {}
for (const e of LABELS) matrix[e] = Object.fromEntries([...LABELS, 'RESTING'].map((g) => [g, 0]))
for (const r of rows) matrix[r.expected][r.got] = (matrix[r.expected][r.got] ?? 0) + 1

const short = (l: string) => ({ gamblers: 'GF', representativeness: 'REP', equiprobability: 'EQ', small_numbers: 'SN', base_rate: 'BR', conjunction: 'CJ', correct: 'OK', other: 'OTH', RESTING: 'REST' })[l] ?? l
const cols = [...LABELS, 'RESTING']
const lines = [
  `# AI accuracy (scripts/eval-ai.ts)`,
  ``,
  `Run: ${new Date().toISOString()} against ${base}/api/explain`,
  `Cases: ${rows.length} (written by the team, not real students). Scored: ${scored.length}. Resting/unscored: ${resting}.`,
  ``,
  `- **Label accuracy: ${correct}/${scored.length} = ${scored.length ? ((100 * correct) / scored.length).toFixed(1) : '0'}%**`,
  `- Misconception cases labelled with the right misconception: ${misconHit}/${misconOnly.length}`,
  ``,
  `## Confusion matrix (rows = expected, columns = AI label)`,
  ``,
  `| expected \\ got | ${cols.map(short).join(' | ')} |`,
  `|---|${cols.map(() => '---').join('|')}|`,
  ...LABELS.map((e) => `| ${short(e)} | ${cols.map((g) => matrix[e][g] || '·').join(' | ')} |`),
  ``,
  `## Failures`,
  ``,
  ...(rows.filter((r) => r.got !== r.expected).map((r) => `- ${r.id}: expected **${r.expected}**, got **${r.got}** — "${r.text}"`) || []),
  ``,
]
const report = lines.join('\n')
console.log('\n' + report)
writeFileSync(root + 'docs/AI-EVAL.md', report)
writeFileSync(root + 'src/content/ai-eval-result.json', JSON.stringify({ runAt: new Date().toISOString(), total: rows.length, scored: scored.length, correct, misconHit, misconTotal: misconOnly.length, matrix, rows }, null, 2))
