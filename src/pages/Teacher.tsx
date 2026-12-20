import { useMemo, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { FamilyThumb, STATUS_LABEL, StatusBadge } from '../components/ui'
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

  const avgRight = valid.length ? valid.reduce((n, r) => n + (r.ok ? r.s.rightAnswers : 0), 0) / valid.length : 0
  const avgReal = valid.length ? valid.reduce((n, r) => n + (r.ok ? r.s.realUnderstanding : 0), 0) / valid.length : 0
  const hidden = valid.reduce((n, r) => n + (r.ok ? r.s.rightAnswerWrongReason.length : 0), 0)
  const ORDER: Status[] = ['misconception', 'fragile', 'unknown', 'understands']
  const FILL: Record<Status, string> = { misconception: 'var(--miscon-solid)', fragile: 'var(--fragile-solid)', unknown: 'var(--unknown-solid)', understands: 'var(--ok-solid)' }

  const exportCsv = () => {
    const head = ['Student', 'Right answers', 'Real understanding', ...FAMILIES.map((f) => f.name)]
    const lines = valid.map((r) => (r.ok ? [r.name, r.s.rightAnswers, r.s.realUnderstanding, ...FAMILY_IDS.map((f) => (r.s.families[f] ? STATUS_LABEL[r.s.families[f]!] : ''))] : []))
    const csv = [head, ...lines].map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'thinkprint-class.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <AppShell
      active="teacher"
      crumb="For teachers"
      title="Class misconception map"
      actions={
        <>
          <button className="btn btn-ghost btn-sm hide-sm" onClick={() => { setText(sampleClass()); setIsSample(true) }}>Load sample class</button>
          <button className="btn btn-primary btn-sm" disabled={!valid.length} onClick={exportCsv}>Export CSV</button>
        </>
      }
    >
      <div className="stack">
        <div className="kpis">
          <div className="kpi"><div className="k">Students</div><div className="v">{valid.length}</div><div className="d">valid result codes</div></div>
          <div className="kpi"><div className="k">Avg quiz score</div><div className="v">{avgRight.toFixed(1)}<small>/12</small></div><div className="d">right answers</div></div>
          <div className="kpi hero-kpi"><div className="k">Avg real understanding</div><div className="v">{avgReal.toFixed(1)}<small>/12</small></div><div className="d">right answer + reason + sure</div></div>
          <div className="kpi"><div className="k">Hidden by a quiz</div><div className="v">{hidden}</div><div className="d">right answers from a misconception</div></div>
        </div>

        <div className="cols">
          <div className="stack">
            {valid.length > 0 && top.c.misconception > 0 && (
              <div className="panel next-panel" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <FamilyThumb id={top.f} size={64} />
                <div>
                  <div className="tiny" style={{ color: '#7dd3fc', fontFamily: 'var(--mono)', letterSpacing: '.1em' }}>TEACH THIS NEXT</div>
                  <b style={{ fontSize: 18 }}>{FAMILIES.find((x) => x.id === top.f)!.name}</b>: {top.c.misconception} of {valid.length} students hold this misconception.
                  <div className="small" style={{ color: '#dce8ff' }}>Run its simulation together on the projector, then everyone answers the re-check question.</div>
                </div>
              </div>
            )}

            <div className="panel">
              <div className="panel-title">By misconception family <span className="panel-sub">share of students</span></div>
              {valid.length === 0 ? (
                <p className="small muted">Paste result codes or load the sample class to see the chart.</p>
              ) : (
                counts.map(({ f, c }) => (
                  <div key={f} className="hbar" style={{ gridTemplateColumns: '170px 1fr 70px' }}>
                    <span>{FAMILIES.find((x) => x.id === f)!.name}</span>
                    <span className="track" style={{ display: 'flex', height: 16 }}>
                      {ORDER.map((st) => (
                        <span key={st} title={`${STATUS_LABEL[st]}: ${c[st]}`} style={{ width: `${(c[st] / valid.length) * 100}%`, background: FILL[st], transition: 'width 500ms' }} />
                      ))}
                    </span>
                    <b className="small">{c.misconception} miscon.</b>
                  </div>
                ))
              )}
              <div className="legend">{ORDER.map((st) => <span key={st}><StatusBadge status={st} /></span>)}</div>
            </div>

            {rows.length > 0 && (
              <div className="panel table-wrap">
                <div className="panel-title">Heatmap <span className="panel-sub">one row per student</span></div>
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
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <aside className="stack">
            <div className="panel">
              <label htmlFor="codes" className="panel-title" style={{ display: 'flex' }}>Result codes <span className="panel-sub">{rows.length} lines</span></label>
              <textarea
                id="codes"
                value={text}
                onChange={(e) => { setText(e.target.value); setIsSample(false) }}
                placeholder={'Emma: TP1-hhhhhhhhhhhh\nLukas: TP1-...'}
                style={{ width: '100%', minHeight: 220, border: '1.5px solid var(--chip-line)', borderRadius: 14, padding: 12, fontFamily: 'var(--mono)', fontSize: 13 }}
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => { setText(sampleClass()); setIsSample(true) }}>Sample class</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setText('')}>Clear</button>
              </div>
              {isSample && <p className="tiny muted" style={{ marginTop: 8 }}>Sample data: virtual students from our Method section, not real students.</p>}
            </div>
            <div className="panel">
              <div className="panel-title">How it works</div>
              <div className="tip"><b>1</b><span>Students take the check and copy their result code.</span></div>
              <div className="tip"><b>2</b><span>Paste the codes here, one per line, optionally with a name.</span></div>
              <div className="tip"><b>3</b><span>Everything is computed in this browser. Nothing is uploaded.</span></div>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  )
}
