import { useRef, useState } from 'react'
import evalSet from '../content/ai-eval.json'
import { evalMarkdown, summarizeEval, type EvalRow } from '../lib/evalReport'

/**
 * Unlisted page (#/eval) that runs the 36 labelled explanations through the
 * live /api/explain from the browser, pacing requests to stay inside Groq's
 * free limits and the app's own per-IP limit. Same logic as scripts/eval-ai.ts.
 */
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function EvalRunner() {
  const [rows, setRows] = useState<EvalRow[]>([])
  const [log, setLog] = useState<string[]>([])
  const [running, setRunning] = useState(false)
  const stop = useRef(false)
  const all = evalSet.cases as { id: string; itemId: string; label: string; text: string; set?: string }[]
  const [only, setOnly] = useState<'all' | 'tuning' | 'holdout' | 'holdout2'>('all')
  const cases = only === 'all' ? all : all.filter((c) => c.set === only)

  const say = (s: string) => setLog((l) => [...l.slice(-30), `${new Date().toLocaleTimeString()} ${s}`])

  const run = async () => {
    setRunning(true)
    stop.current = false
    const out: EvalRow[] = []
    for (const c of cases) {
      if (stop.current) break
      let got = ''
      let evidence = ''
      for (let attempt = 0; attempt < 15 && !got && !stop.current; attempt++) {
        try {
          const res = await fetch('/api/explain', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ itemId: c.itemId, text: c.text }) })
          if (res.status === 429) {
            say(`${c.id}: app rate limit, waiting 60 s`)
            await sleep(60_000)
            continue
          }
          const body = await res.json()
          if (body.ok) {
            got = body.result.label
            evidence = body.result.evidence
          } else {
            say(`${c.id}: AI resting, waiting 30 s`)
            await sleep(30_000)
          }
        } catch {
          await sleep(10_000)
        }
      }
      out.push({ id: c.id, expected: c.label, got: got || 'RESTING', evidence, text: c.text, set: c.set })
      setRows([...out])
      say(`${c.id}: expected ${c.label}, got ${got || 'RESTING'}`)
      await sleep(7_000)
    }
    setRunning(false)
  }

  const summary = rows.length ? summarizeEval(rows) : null
  return (
    <main className="page">
      <div className="wrap" style={{ maxWidth: 900 }}>
        <span className="eyebrow">Method / AI evaluation</span>
        <h1 className="h2">Run the AI accuracy test</h1>
        <p className="muted small">{cases.length} labelled explanations, sent one by one to the live AI reader. Takes about 10 to 30 minutes.</p>
        <div style={{ display: 'flex', gap: 10, margin: '16px 0' }}>
          <select value={only} disabled={running} onChange={(e) => setOnly(e.target.value as typeof only)} aria-label="Which cases">
            <option value="all">All cases</option>
            <option value="tuning">Original 36</option>
            <option value="holdout">Held-out 18</option>
            <option value="holdout2">Held-out 2 (12)</option>
          </select>
          <button className="btn btn-primary btn-sm" disabled={running} onClick={run}>Run evaluation</button>
          <button className="btn btn-ghost btn-sm" disabled={!running} onClick={() => (stop.current = true)}>Stop</button>
        </div>
        {summary && (
          <p style={{ fontWeight: 800, fontSize: 20 }} id="eval-score">
            {rows.length}/{cases.length} done · accuracy {summary.correct}/{summary.scored}
          </p>
        )}
        <pre className="card" style={{ whiteSpace: 'pre-wrap', fontSize: 12.5 }}>{log.join('\n')}</pre>
        {summary && !running && (
          <>
            <h2 className="h2" style={{ fontSize: 22 }}>Result (JSON)</h2>
            <pre id="eval-json" className="card" style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>{JSON.stringify(summary)}</pre>
            <pre className="card" style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>{evalMarkdown(summary, window.location.origin + '/api/explain')}</pre>
          </>
        )}
      </div>
    </main>
  )
}
