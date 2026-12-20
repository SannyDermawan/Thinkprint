import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { AiFeedback } from '../components/AiFeedback'
import { ThreeTier } from '../components/ThreeTier'
import { explain } from '../lib/ai'
import { CHECK_ITEMS } from '../lib/bank'
import { go } from '../lib/router'
import { setState, useStore, type AiReading } from '../lib/store'
import type { Response } from '../lib/types'

export default function Check() {
  const saved = useStore()
  const firstOpen = CHECK_ITEMS.findIndex((i) => !saved.responses[i.id])
  const [index, setIndex] = useState(firstOpen === -1 ? 0 : firstOpen)
  const [pending, setPending] = useState<{ response: Response; text: string; ai: AiReading | 'resting' | null } | null>(null)
  const item = CHECK_ITEMS[index]
  const answered = Object.keys(saved.responses).filter((id) => CHECK_ITEMS.some((i) => i.id === id)).length
  const last = index === CHECK_ITEMS.length - 1

  const next = () => {
    setPending(null)
    if (last) {
      setState((s) => ({ ...s, finishedAt: new Date().toISOString() }))
      go('/result')
    } else setIndex(index + 1)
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

  return (
    <main className="page" style={{ background: 'linear-gradient(180deg,#f5f8ff,#fff 280px)' }}>
      <div className="wrap" style={{ maxWidth: 760 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
          <span className="eyebrow">02 / Check</span>
          <span className="small muted">
            Question {index + 1} of {CHECK_ITEMS.length}
          </span>
        </div>
        <div className="progress" aria-label={`${answered} of ${CHECK_ITEMS.length} answered`}>
          <div style={{ width: `${((index + (pending ? 1 : 0)) / CHECK_ITEMS.length) * 100}%` }} />
        </div>
        <p className="small muted" style={{ margin: '14px 0 18px' }}>
          There's no penalty for guessing. Saying how sure you are helps us tell a misconception from something you just haven't met yet.
        </p>
        <AnimatePresence mode="wait">
          <motion.div
            key={item.id}
            className="app-card flat"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <ThreeTier
              key={item.id}
              item={item}
              initial={saved.responses[item.id]}
              initialText={saved.explanations[item.id]?.text}
              allowExplain
              locked={!!pending}
              submitLabel={last ? 'See my Thinkprint' : 'Next question'}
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
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
          <button className="btn btn-ghost btn-sm" disabled={index === 0 || !!pending} onClick={() => setIndex(index - 1)}>
            ← Back
          </button>
          {answered === CHECK_ITEMS.length && !pending && (
            <button className="btn btn-ghost btn-sm" onClick={() => go('/result')}>
              Go to my results →
            </button>
          )}
        </div>
      </div>
    </main>
  )
}
