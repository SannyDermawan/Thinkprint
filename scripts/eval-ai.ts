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
import { evalMarkdown, summarizeEval, type EvalRow } from '../src/lib/evalReport'

const base = process.argv[2]?.replace(/\/$/, '')
if (!base) {
  console.error('Usage: npx tsx scripts/eval-ai.ts <base-url>')
  process.exit(1)
}
const root = fileURLToPath(new URL('..', import.meta.url))
const { cases } = JSON.parse(readFileSync(root + 'src/content/ai-eval.json', 'utf8')) as {
  cases: { id: string; itemId: string; label: string; text: string; set?: string }[]
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

const rows: EvalRow[] = []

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
  if (!got) got = 'RESTING'
  rows.push({ id: c.id, expected: c.label, got, evidence, text: c.text, set: c.set })
  console.log(`${c.id} expected=${c.label} got=${got}${got === c.label ? '' : '  ✗'}`)
  await sleep(7_000)
}

const summary = summarizeEval(rows)
const report = evalMarkdown(summary, `${base}/api/explain`)
console.log('\n' + report)
writeFileSync(root + 'docs/AI-EVAL.md', report)
writeFileSync(root + 'src/content/ai-eval-result.json', JSON.stringify(summary, null, 2))
