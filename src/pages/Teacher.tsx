import { useMemo, useState } from 'react'
import { STATUS_LABEL, StatusBadge } from '../components/ui'
import { CHECK_ITEMS, FAMILIES } from '../lib/bank'
import { FAMILY_IDS, summarize } from '../lib/classify'
import { makePersonas } from '../lib/personas'
import { decodeResult, encodeResult } from '../lib/resultCode'
import type { Status } from '../lib/types'

/** Class heatmap built entirely in the browser from pasted result codes (PRD 6.6). */
function sampleClass(): string {
  const personas = makePersonas(CHECK_ITEMS.length)
  return personas
    .map((p) => `${p.name}: ${encodeResult(CHECK_ITEMS, Object.fromEntries(CHECK_ITEMS.map((it, i) => [it.id, p.respond(it, i)])))}`)
    .join('\n')
}

const SHORT: Record<Status, string> = { understands: '✓', fragile: '~', misconception: '!', unknown: '?' }

export default function Teacher() {
  const [text, setText] = useState('')
  const [isSample, setIsSample] = useState(false)

  const rows = useMemo(() => {
    return text
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line, i) => {
        const m = line.match(/^(.*?)[:\s]*\b(TP1-\S+)\s*$/)
        const name = (m?.[1] || `Student ${i + 1}`).replace(/[:\s]+$/, '').trim() || `Student ${i + 1}`
        const code = m?.[2] ?? line
        try {
          const s = summarize(CHECK_ITEMS, decodeResult(CHECK_ITEMS, code))
          return { name, ok: true as const, s }
        } catch (e) {
          return { name, ok: false as const, error: (e as Error).message }
        }
      })
  }, [text])

  const valid = rows.filter((r) => r.ok)
  const counts = FAMILY_IDS.map((f) => {
    const c: Record<Status, number> = { understands: 0, fragile: 0, misconception: 0, unknown: 0 }
    for (const r of valid) if (r.ok && r.s.families[f]) c[r.s.families[f]!]++
    return { f, c }
  })
  const top = [...counts].sort((a, b) => b.c.misconception - a.c.misconception)[0]

  return (
    <main>
      <section className="page-head">
        <div className="wrap">
          <span className="eyebrow light">05 / For teachers</span>
          <h1>Your class's misconception map</h1>
          <p style={{ color: '#dce8ff', marginTop: 10, maxWidth: 680 }}>
            Students copy their result code from the results page. Paste the codes here, one per line, optionally with a name. Everything is computed in this browser; nothing is uploaded.
          </p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="card">
            <label htmlFor="codes" className="lbl" style={{ display: 'block', marginTop: 0 }}>Result codes</label>
            <textarea
              id="codes"
              value={text}
              onChange={(e) => { setText(e.target.value); setIsSample(false) }}
              placeholder={'Aisha: TP1-hhhhhhhhhhhh\nBudi: TP1-...'}
              style={{ width: '100%', minHeight: 140, border: '1.5px solid var(--chip-line)', borderRadius: 14, padding: 12, fontFamily: 'var(--mono)', fontSize: 14 }}
            />
            <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => { setText(sampleClass()); setIsSample(true) }}>Load sample class (virtual students)</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setText('')}>Clear</button>
            </div>
            {isSample && <p className="tiny muted" style={{ marginTop: 8 }}>Sample data: these are the virtual students from our Method section, not real students.</p>}
          </div>

          {rows.length > 0 && (
            <>
              {valid.length > 0 && top.c.misconception > 0 && (
                <div className="highlight" style={{ marginTop: 24 }}>
                  <StatusBadge status="misconception" />
                  <div>
                    <b>{FAMILIES.find((x) => x.id === top.f)!.name}</b> is the most common misconception: {top.c.misconception} of {valid.length} students.
                    <div className="small muted">Suggested next lesson: run its simulation together, then have everyone answer the re-check question.</div>
                  </div>
                </div>
              )}
              <div className="card table-wrap" style={{ marginTop: 20 }}>
                <table className="heat">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Right / Real</th>
                      {FAMILIES.map((f) => <th key={f.id}>{f.name}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) =>
                      r.ok ? (
                        <tr key={i}>
                          <td className="name">{r.name}</td>
                          <td className="name">{r.s.rightAnswers} / {r.s.realUnderstanding}</td>
                          {FAMILY_IDS.map((f) => {
                            const st = r.s.families[f]
                            return <td key={f} className={st ?? 'none'} title={st ? STATUS_LABEL[st] : 'Not answered'}>{st ? SHORT[st] : '–'}</td>
                          })}
                        </tr>
                      ) : (
                        <tr key={i}>
                          <td className="name">{r.name}</td>
                          <td className="name" colSpan={7} style={{ color: '#BE123C' }}>Couldn't read this code: {r.error}</td>
                        </tr>
                      ),
                    )}
                    {valid.length > 1 && (
                      <tr>
                        <td className="name"><b>Class ({valid.length})</b></td>
                        <td className="name">misconceptions</td>
                        {counts.map(({ f, c }) => (
                          <td key={f} className={c.misconception ? 'misconception' : 'understands'}>{c.misconception}</td>
                        ))}
                      </tr>
                    )}
                  </tbody>
                </table>
                <div className="legend">
                  {(['understands', 'fragile', 'misconception', 'unknown'] as const).map((s) => (
                    <span key={s}><StatusBadge status={s} /></span>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  )
}
