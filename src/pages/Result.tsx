import { motion } from 'framer-motion'
import { useState } from 'react'
import { labelName } from '../components/AiFeedback'
import { CountUp, Mascot, STATUS_HINT, STATUS_LABEL, StatusBadge } from '../components/ui'
import { CHECK_ITEMS, FAMILIES, itemById } from '../lib/bank'
import { FAMILY_IDS } from '../lib/classify'
import { checkSummary } from '../lib/effective'
import { decodeResult, encodeResult } from '../lib/resultCode'
import { go } from '../lib/router'
import { resetCheck, setState, useStore } from '../lib/store'
import { effectiveResponses } from '../lib/effective'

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
  const answered = CHECK_ITEMS.filter((i) => saved.responses[i.id]).length

  if (answered === 0) {
    return (
      <main className="page">
        <div className="wrap" style={{ maxWidth: 640, textAlign: 'center', paddingTop: 60 }}>
          <Mascot mood="curious" size={88} />
          <h1 className="h2">No Thinkprint yet</h1>
          <p className="lead" style={{ margin: '0 auto 24px' }}>Answer the 12-question check first. It takes about 4 minutes.</p>
          <button className="btn btn-primary" onClick={() => go('/check')}>Start the check</button>
          <LoadCode />
        </div>
      </main>
    )
  }

  const s = checkSummary(saved)
  const code = encodeResult(CHECK_ITEMS, effectiveResponses(saved))
  const total = CHECK_ITEMS.length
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
    <main>
      <section className="page-head">
        <div className="wrap">
          <span className="eyebrow light">03 / Your Thinkprint</span>
          <h1>
            Right answers: <CountUp to={s.rightAnswers} />/{total}. Real understanding: <CountUp to={s.realUnderstanding} />/{total}.
          </h1>
          <p style={{ color: '#dce8ff', marginTop: 10, maxWidth: 680, fontSize: 17 }}>
            A normal quiz would stop at the first number. The second only counts answers you got right, for the right reason, and knew you knew.
            {answered < total && ` (${total - answered} questions not answered yet.)`}
          </p>
          <div className="score-row">
            <div className="score quiz">
              <div className="t">A normal quiz says</div>
              <div className="n"><CountUp to={s.rightAnswers} /><small>/{total}</small></div>
            </div>
            <div className="score real">
              <div className="t">Thinkprint says</div>
              <div className="n"><CountUp to={s.realUnderstanding} /><small>/{total}</small></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 56 }}>
        <div className="wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'end' }}>
            <div>
              <span className="eyebrow">Gap map</span>
              <h2 className="h2">Six ways probability fools people</h2>
            </div>
            <div className="legend" style={{ marginTop: 0 }}>
              {(['understands', 'fragile', 'misconception', 'unknown'] as const).map((st) => (
                <span key={st} title={STATUS_HINT[st]}><StatusBadge status={st} /></span>
              ))}
            </div>
          </div>
          <div className="gap-grid" style={{ marginTop: 20 }}>
            {FAMILY_IDS.map((fid, i) => {
              const f = FAMILIES.find((x) => x.id === fid)!
              const st = s.families[fid]
              return (
                <motion.div
                  key={fid}
                  className={`gap-card ${st ?? 'unknown'}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * i, duration: 0.35 }}
                >
                  <span className="state">{st ? STATUS_LABEL[st] : 'Not checked'}</span>
                  <h3>{f.name}</h3>
                  <p>{st === 'misconception' ? `You seem to believe: ${f.belief.charAt(0).toLowerCase()}${f.belief.slice(1)}` : st ? STATUS_HINT[st] : 'No answers yet.'}</p>
                  <button className="btn btn-white btn-sm" onClick={() => go(`/explore/${fid}`)}>
                    {st === 'understands' ? 'Explore anyway' : 'Explore & re-check →'}
                  </button>
                </motion.div>
              )
            })}
          </div>

          {s.rightAnswerWrongReason.length > 0 && (
            <div style={{ marginTop: 40 }}>
              <span className="eyebrow">Right answer, shaky reason</span>
              <h3 className="h2" style={{ fontSize: 26 }}>
                {s.rightAnswerWrongReason.length} right answer{s.rightAnswerWrongReason.length > 1 ? 's' : ''} came from a misconception
              </h3>
              <p className="muted" style={{ marginBottom: 14 }}>A normal quiz would have marked these correct.</p>
              <div style={{ display: 'grid', gap: 12 }}>
                {s.rightAnswerWrongReason.map((r) => {
                  const it = itemById(r.itemId)
                  const resp = effectiveResponses(saved)[r.itemId]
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
            <div style={{ marginTop: 40 }}>
              <span className="eyebrow">Extra signal from your own words (AI)</span>
              <p className="muted small" style={{ margin: '6px 0 14px', maxWidth: 680 }}>
                The AI reading never changes your diagnosis unless you confirm it. The diagnosis above comes from your answer, reason and confidence.
              </p>
              <div style={{ display: 'grid', gap: 12 }}>
                {aiSignals.map((it) => {
                  const e = saved.explanations[it.id]
                  const ai = e.ai as { label: string; evidence: string; feedback: string }
                  const chosen = it.reasons.find((x) => x.id === saved.responses[it.id]?.reasonId)?.maps_to
                  const differs = ai.label !== chosen
                  const confirmed = saved.confirmed[it.id] === ai.label
                  return (
                    <div key={it.id} className="card" style={{ padding: 18 }}>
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

          <div className="grid-2" style={{ marginTop: 44 }}>
            <div className="card">
              <span className="eyebrow">Share with your teacher</span>
              <h3>Your result code</h3>
              <p className="small muted" style={{ marginBottom: 12 }}>It holds only your answers, no name or personal data. Your teacher pastes it into the class view.</p>
              <div className="code-box">
                <span className="code">{code}</span>
                <button className="btn btn-primary btn-sm" onClick={copy}>{copied ? 'Copied ✓' : 'Copy code'}</button>
              </div>
            </div>
            <div className="card">
              <span className="eyebrow">Next</span>
              <h3>Fix one idea at a time</h3>
              <p className="small muted" style={{ marginBottom: 14 }}>Each simulation takes 2 minutes and ends with a fresh re-check question.</p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-primary btn-sm" onClick={() => {
                  const first = FAMILY_IDS.find((f) => s.families[f] === 'misconception') ?? FAMILY_IDS.find((f) => s.families[f] !== 'understands') ?? 'gamblers'
                  go(`/explore/${first}`)
                }}>Start exploring</button>
                <button className="btn btn-ghost btn-sm" onClick={() => { resetCheck(); go('/check') }}>Retake the check</button>
              </div>
            </div>
          </div>
          <p className="tiny muted" style={{ marginTop: 18 }}>Saved in this browser only. Educational prototype, not a graded assessment.</p>
        </div>
      </section>
    </main>
  )
}
