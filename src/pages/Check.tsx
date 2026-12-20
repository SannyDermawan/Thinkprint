import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { AiFeedback } from '../components/AiFeedback'
import { AppShell } from '../components/AppShell'
import { ThreeTier } from '../components/ThreeTier'
import { explain } from '../lib/ai'
import { CHECK_ITEMS, FAMILIES } from '../lib/bank'
import { checkSummary, effectiveResponses } from '../lib/effective'
import { encodeResult } from '../lib/resultCode'
import { go } from '../lib/router'
import { setState, useStore, type AiReading } from '../lib/store'
import type { Response } from '../lib/types'

export default function Check() {
  const saved = useStore()
  const firstOpen = CHECK_ITEMS.findIndex((i) => !saved.responses[i.id])
  const [index, setIndex] = useState(firstOpen === -1 ? 0 : firstOpen)
  const [pending, setPending] = useState<{ response: Response; text: string; ai: AiReading | 'resting' | null } | null>(null)
  const item = CHECK_ITEMS[index]
  const answered = CHECK_ITEMS.filter((i) => saved.responses[i.id]).length
  const last = index === CHECK_ITEMS.length - 1
  const family = FAMILIES.find((f) => f.id === item.family)

  const next = () => {
    setPending(null)
    if (last || answered === CHECK_ITEMS.length) {
      setState((s) => {
        const at = new Date().toISOString()
        const sum = checkSummary(s)
        const code = encodeResult(CHECK_ITEMS, effectiveResponses(s))
        const history = [...(s.history ?? []).filter((h) => h.code !== code), { at, right: sum.rightAnswers, real: sum.realUnderstanding, code }].slice(-8)
        return { ...s, finishedAt: at, history }
      })
      go('/result')
    } else {
      const after = CHECK_ITEMS.findIndex((i, k) => k > index && !saved.responses[i.id])
      setIndex(after === -1 ? Math.min(index + 1, CHECK_ITEMS.length - 1) : after)
    }
  }

  const submit = async (response: Response, text: string) => {
    setState((s) => ({
      ...s,
      responses: { ...s.responses, [item.id]: response },
      explanations: text ? { ...s.explanations, [item.id]: { text, ai: null } } : s.explanations,
    }))
    if (!text) {
      next()
      return
    }
    setPending({ response, text, ai: null })
    const ai = await explain(item.id, text)
    setState((s) => ({ ...s, explanations: { ...s.explanations, [item.id]: { text, ai } } }))
    setPending((p) => (p ? { ...p, ai } : p))
  }

  const jump = (k: number) => {
    if (pending) return
    setIndex(k)
  }

  return (
    <AppShell
      active="check"
      crumb="Check · 12 questions"
      title="Probability check"
      actions={
        answered === CHECK_ITEMS.length ? (
          <button className="btn btn-primary btn-sm" onClick={() => go('/result')}><span className="only-wide">See my Thinkprint →</span><span className="only-narrow">My result →</span></button>
        ) : (
          <span className="q-pill">{answered}/{CHECK_ITEMS.length} answered</span>
        )
      }
    >
      <div className="cols">
        <div className="stack">
          <div className="stepper" aria-hidden>
            {CHECK_ITEMS.map((i, k) => (
              <span key={i.id} className={saved.responses[i.id] || k < index ? 'done' : ''} />
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={item.id}
              className="panel"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <div className="q-head">
                <span className="q-pill">Question {index + 1} of {CHECK_ITEMS.length}</span>
                <span className="panel-sub">{family?.name}</span>
              </div>
              <ThreeTier
                key={item.id}
                item={item}
                initial={saved.responses[item.id]}
                initialText={saved.explanations[item.id]?.text}
                allowExplain
                locked={!!pending}
                submitLabel={last ? 'See my Thinkprint' : 'Save and continue'}
                onSubmit={submit}
              />
              {pending && (
                <>
                  <AiFeedback item={item} response={pending.response} text={pending.text} ai={pending.ai} loading={!pending.ai} />
                  <button className="btn btn-primary btn-block go" onClick={next} disabled={!pending.ai}>
                    {last ? 'See my Thinkprint' : 'Next question'}
                  </button>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn btn-ghost btn-sm" disabled={index === 0 || !!pending} onClick={() => setIndex(index - 1)}>
              ← Previous
            </button>
            <button className="btn btn-ghost btn-sm" disabled={last || !!pending} onClick={() => setIndex(index + 1)}>
              Skip for now →
            </button>
          </div>
        </div>
        <aside className="stack">
          <div className="panel">
            <div className="panel-title">
              Questions <span className="panel-sub">{answered} done</span>
            </div>
            <div className="qmap">
              {CHECK_ITEMS.map((i, k) => (
                <button
                  key={i.id}
                  className={`${saved.responses[i.id] ? 'done' : ''}${k === index ? ' cur' : ''}`}
                  onClick={() => jump(k)}
                  aria-label={`Question ${k + 1}${saved.responses[i.id] ? ', answered' : ''}`}
                  aria-current={k === index ? 'step' : undefined}
                >
                  {k + 1}
                </button>
              ))}
            </div>
            <div className="progress" style={{ marginTop: 16 }}>
              <div style={{ width: `${(answered / CHECK_ITEMS.length) * 100}%` }} />
            </div>
          </div>
          <div className="panel">
            <div className="panel-title">Three parts, one question</div>
            <div className="tip"><b>1</b><span><b>Answer</b> — what you think is true.</span></div>
            <div className="tip"><b>2</b><span><b>Why</b> — the idea behind it. This is what we diagnose.</span></div>
            <div className="tip"><b>3</b><span><b>How sure</b> — separates a misconception from a guess.</span></div>
            <div className="tip"><b>✦</b><span>No score, no penalty. Guessing is a valid answer.</span></div>
          </div>
        </aside>
      </div>
    </AppShell>
  )
}
