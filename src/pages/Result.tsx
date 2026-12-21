import { motion } from 'framer-motion'
import { useState } from 'react'
import { labelName } from '../components/AiFeedback'
import { AppShell } from '../components/AppShell'
import { CONFIDENCE_LABEL } from '../components/ThreeTier'
import { CountUp, FamilyThumb, Mascot, MascotSay, STATUS_HINT, STATUS_LABEL, StatusBadge } from '../components/ui'
import { CHECK_ITEMS, FAMILIES, itemById } from '../lib/bank'
import { FAMILY_IDS } from '../lib/classify'
import { checkSummary, effectiveResponses } from '../lib/effective'
import { decodeResult, encodeResult } from '../lib/resultCode'
import { go } from '../lib/router'
import { resetCheck, setState, useStore } from '../lib/store'
import type { Status } from '../lib/types'

const STATUS_FILL: Record<Status, string> = {
  understands: 'var(--ok)',
  fragile: 'var(--fragile)',
  misconception: 'var(--miscon)',
  unknown: 'var(--unknown)',
}
const ORDER: Status[] = ['misconception', 'fragile', 'unknown', 'understands']

function LoadCode() {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const load = () => {
    try {
      const responses = decodeResult(CHECK_ITEMS, code)
      setState((s) => ({ ...s, responses, explanations: {}, confirmed: {}, finishedAt: new Date().toISOString() }))
      setError('')
    } catch (e) {
      setError((e as Error).message)
    }
  }
  return (
    <form className="input-row" style={{ maxWidth: 460, margin: '18px auto 0' }} onSubmit={(e) => { e.preventDefault(); load() }}>
      <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Have a result code? TP1-…" aria-label="Result code" />
      <button className="btn btn-ghost btn-sm" disabled={!code.trim()}>Open</button>
      {error && <p className="tiny" style={{ color: '#BE123C', width: '100%' }}>{error}</p>}
    </form>
  )
}

export default function Result() {
  const saved = useStore()
  const [copied, setCopied] = useState(false)
  const [filter, setFilter] = useState<Status | 'all'>('all')
  const answered = CHECK_ITEMS.filter((i) => saved.responses[i.id]).length

  if (answered === 0) {
    return (
      <AppShell active="result" crumb="Your result" title="My Thinkprint">
        <div className="panel empty">
          <Mascot mood="curious" size={88} />
          <h2 className="h2">No Thinkprint yet</h2>
          <p className="muted" style={{ marginBottom: 20 }}>Answer the 12-question check first. It takes about 4 minutes.</p>
          <button className="btn btn-primary" onClick={() => go('/check')}>Start the check</button>
          <LoadCode />
        </div>
      </AppShell>
    )
  }

  const s = checkSummary(saved)
  const eff = effectiveResponses(saved)
  const code = encodeResult(CHECK_ITEMS, eff)
  const total = CHECK_ITEMS.length
  const miscFamilies = FAMILY_IDS.filter((f) => s.families[f] === 'misconception')
  const counts = Object.fromEntries(ORDER.map((st) => [st, s.results.filter((r) => r.status === st).length])) as Record<Status, number>
  const nextFamily = miscFamilies[0] ?? FAMILY_IDS.find((f) => s.families[f] === 'fragile' || s.families[f] === 'unknown') ?? null
  const rows = s.results.filter((r) => filter === 'all' || r.status === filter)
  const aiSignals = CHECK_ITEMS.filter((i) => {
    const e = saved.explanations[i.id]
    return e && e.ai && e.ai !== 'resting' && e.ai.label !== 'other'
  })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <AppShell
      active="result"
      crumb="Your result"
      title="My Thinkprint"
      actions={
        <>
          <button className="btn btn-ghost btn-sm hide-sm" onClick={() => { resetCheck(); go('/check') }}>Retake</button>
          <button className="btn btn-primary btn-sm" onClick={copy}>{copied ? 'Copied ✓' : 'Copy result code'}</button>
        </>
      }
    >
      <div className="stack">
        <MascotSay mood={miscFamilies.length === 0 ? 'cheer' : 'curious'} size={60}>
          {miscFamilies.length === 0 ? (
            <>Your Thinkprint is ready, and I found <b>no confident misconception</b>. Nice work. The cards below show where you were only guessing.</>
          ) : (
            <>Your Thinkprint is ready. A quiz would give you <b>{s.rightAnswers}/{total}</b>, but <b>{s.realUnderstanding}/{total}</b> show real understanding. Let's start with <b>{FAMILIES.find((f) => f.id === miscFamilies[0])?.name}</b>.</>
          )}
        </MascotSay>
        <div className="kpis">
          <div className="kpi">
            <div className="k">A normal quiz says</div>
            <div className="v"><CountUp to={s.rightAnswers} /><small>/{total}</small></div>
            <div className="d">right answers</div>
          </div>
          <div className="kpi hero-kpi">
            <div className="k">Thinkprint says</div>
            <div className="v"><CountUp to={s.realUnderstanding} /><small>/{total}</small></div>
            <div className="d">right answer + right reason + sure</div>
          </div>
          <div className="kpi">
            <div className="k">Misconceptions</div>
            <div className="v"><CountUp to={miscFamilies.length} /><small>/6</small></div>
            <div className="d">idea families</div>
            <div className="bar" style={{ width: `${(miscFamilies.length / 6) * 100}%`, background: 'var(--miscon)' }} />
          </div>
          <div className="kpi">
            <div className="k">Hidden by a quiz</div>
            <div className="v"><CountUp to={s.rightAnswerWrongReason.length} /></div>
            <div className="d">right answers, wrong reason</div>
          </div>
        </div>

        {answered < total && (
          <div className="panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: 16 }}>
            <span><b>{total - answered} questions</b> not answered yet, so some families may read “Not checked”.</span>
            <button className="btn btn-ghost btn-sm" onClick={() => go('/check')}>Finish the check</button>
          </div>
        )}

        <div className="cols">
          <div className="stack">
            <div className="panel">
              <div className="panel-title">
                Gap map
                <span className="legend" style={{ margin: 0 }}>
                  {ORDER.map((st) => <span key={st} title={STATUS_HINT[st]}><StatusBadge status={st} /></span>)}
                </span>
              </div>
              <div className="gapmap">
                {FAMILY_IDS.map((fid, i) => {
                  const f = FAMILIES.find((x) => x.id === fid)!
                  const st = s.families[fid]
                  return (
                    <motion.button
                      key={fid}
                      className={`gm-card ${st ?? 'none'}`}
                      onClick={() => go(`/explore/${fid}`)}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 * i, duration: 0.3 }}
                    >
                      <FamilyThumb id={fid} size={56} />
                      <span className="gm-body">
                        <span className="gm-name">{f.name}</span>
                        <StatusBadge status={st} />
                        <span className="gm-note">
                          {st === 'misconception' ? `Seems to believe: ${f.belief.charAt(0).toLowerCase()}${f.belief.slice(1)}` : st ? STATUS_HINT[st] : 'No answers yet.'}
                        </span>
                      </span>
                      <span className="gm-go" aria-hidden>→</span>
                    </motion.button>
                  )
                })}
              </div>
            </div>

            <div className="panel">
              <div className="panel-title" style={{ flexWrap: 'wrap' }}>
                Question by question
                <div className="seg" role="tablist" aria-label="Filter questions">
                  {(['all', ...ORDER] as const).map((k) => (
                    <button key={k} role="tab" aria-selected={filter === k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>
                      {k === 'all' ? `All ${s.results.length}` : `${STATUS_LABEL[k]} ${counts[k]}`}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="tbl">
                  <thead>
                    <tr><th>#</th><th>Question</th><th>Answer</th><th>Your reason</th><th>Sure?</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const it = itemById(r.itemId)
                      const resp = eff[r.itemId]
                      const n = CHECK_ITEMS.findIndex((x) => x.id === r.itemId) + 1
                      return (
                        <tr key={r.itemId}>
                          <td className="muted">{n}</td>
                          <td style={{ minWidth: 200 }}>
                            <b>{FAMILIES.find((f) => f.id === it.family)?.name}</b>
                            <div className="tiny muted">{it.prompt.split('\n')[0].slice(0, 90)}{it.prompt.length > 90 ? '…' : ''}</div>
                          </td>
                          <td>{r.answerCorrect ? <span className="tick ok" aria-label="Correct">✓</span> : <span className="tick no" aria-label="Wrong">✕</span>}</td>
                          <td className="small" style={{ minWidth: 200 }}>{it.reasons.find((x) => x.id === resp.reasonId)?.text}</td>
                          <td className="small">{CONFIDENCE_LABEL[resp.confidence]}</td>
                          <td><StatusBadge status={r.status} /></td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                {rows.length === 0 && <p className="small muted" style={{ padding: 14 }}>No questions with this status.</p>}
              </div>
            </div>

            {s.rightAnswerWrongReason.length > 0 && (
              <div className="panel">
                <div className="panel-title">Right answer, shaky reason <span className="panel-sub">a quiz marks these ✓</span></div>
                <div style={{ display: 'grid', gap: 12 }}>
                  {s.rightAnswerWrongReason.map((r) => {
                    const it = itemById(r.itemId)
                    const resp = eff[r.itemId]
                    return (
                      <div key={r.itemId} className="highlight">
                        <StatusBadge status="misconception" />
                        <div>
                          <p style={{ fontWeight: 700 }}>{it.prompt.split('\n')[0]}</p>
                          <p className="small muted">
                            You answered “{it.options.find((o) => o.id === resp.answerId)?.text}” because “{it.reasons.find((x) => x.id === resp.reasonId)?.text}”.
                          </p>
                          <p className="small" style={{ marginTop: 4 }}>{it.explain}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {aiSignals.length > 0 && (
              <div className="panel">
                <div className="panel-title">From your own words <span className="panel-sub">AI reading · counts only if you confirm</span></div>
                <div style={{ display: 'grid', gap: 12 }}>
                  {aiSignals.map((it) => {
                    const e = saved.explanations[it.id]
                    const ai = e.ai as { label: string; evidence: string; feedback: string }
                    const chosen = it.reasons.find((x) => x.id === saved.responses[it.id]?.reasonId)?.maps_to
                    const differs = ai.label !== chosen
                    const confirmed = saved.confirmed[it.id] === ai.label
                    return (
                      <div key={it.id} className="highlight" style={{ display: 'block' }}>
                        <p className="small" style={{ fontWeight: 700 }}>{it.prompt.split('\n')[0]}</p>
                        <p className="small muted">You wrote: “{e.text}”</p>
                        <p className="small" style={{ marginTop: 6 }}>
                          {differs ? <>Your words suggest <b>{labelName(ai.label)}</b>, but you picked a different reason.</> : <>Your words match the reason you picked.</>}
                        </p>
                        {differs && (
                          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                            {confirmed ? (
                              <>
                                <span className="badge understands">Confirmed: counted in your diagnosis</span>
                                <button className="btn btn-ghost btn-sm" onClick={() => setState((st) => { const c = { ...st.confirmed }; delete c[it.id]; return { ...st, confirmed: c } })}>Undo</button>
                              </>
                            ) : (
                              <button className="btn btn-ghost btn-sm" onClick={() => setState((st) => ({ ...st, confirmed: { ...st.confirmed, [it.id]: ai.label } }))}>
                                Yes, that's what I really think
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <aside className="stack">
            {nextFamily && (
              <div className="panel next-panel">
                <div className="panel-title" style={{ color: '#fff' }}>Recommended next</div>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  <FamilyThumb id={nextFamily} size={72} />
                  <div>
                    <b style={{ fontSize: 17 }}>{FAMILIES.find((f) => f.id === nextFamily)?.name}</b>
                    <p className="small" style={{ color: '#dce8ff' }}>2-minute simulation, then one re-check question.</p>
                  </div>
                </div>
                <button className="btn btn-white btn-block" style={{ marginTop: 14 }} onClick={() => go(`/explore/${nextFamily}`)}>Explore & re-check</button>
              </div>
            )}

            <div className="panel">
              <div className="panel-title">Status of {s.results.length} answers</div>
              {ORDER.map((st) => (
                <div key={st} className="hbar">
                  <span>{STATUS_LABEL[st]}</span>
                  <span className="track"><motion.span className="fill" style={{ display: 'block', background: STATUS_FILL[st] }} initial={{ width: 0 }} animate={{ width: `${(counts[st] / total) * 100}%` }} transition={{ duration: 0.6 }} /></span>
                  <b>{counts[st]}</b>
                </div>
              ))}
            </div>

            <div className="panel">
              <div className="panel-title">Share with your teacher</div>
              <p className="small muted" style={{ marginBottom: 10 }}>Only your answers, no name. Your teacher pastes it into Class view.</p>
              <div className="code-box">
                <span className="code">{code}</span>
                <button className="btn btn-primary btn-sm" onClick={copy}>{copied ? 'Copied ✓' : 'Copy'}</button>
              </div>
            </div>

            {(saved.history?.length ?? 0) > 0 && (
              <div className="panel">
                <div className="panel-title">Your attempts</div>
                {[...(saved.history ?? [])].reverse().map((h) => (
                  <div key={h.at} className="tip" style={{ justifyContent: 'space-between' }}>
                    <span>{new Date(h.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}, {new Date(h.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</span>
                    <span>Quiz <b>{h.right}</b> · Real <b>{h.real}</b></span>
                  </div>
                ))}
              </div>
            )}
            <p className="tiny muted">Saved in this browser only. Educational prototype, not a graded assessment.</p>
          </aside>
        </div>
      </div>
    </AppShell>
  )
}
