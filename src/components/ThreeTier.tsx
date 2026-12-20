import { useState } from 'react'
import type { Confidence, Item, Response } from '../lib/types'
import { Chip } from './ui'

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  guess: 'Guessing',
  fairly: 'Fairly sure',
  very: 'Very sure',
}

interface Props {
  item: Item
  initial?: Partial<Response>
  initialText?: string
  allowExplain?: boolean
  submitLabel?: string
  locked?: boolean
  onSubmit: (r: Response, text: string) => void
}

/** One three-tier question: answer → why → how sure, plus optional free-text explanation. */
export function ThreeTier({ item, initial, initialText = '', allowExplain, submitLabel = 'Check my thinking', locked, onSubmit }: Props) {
  const [answerId, setAnswer] = useState(initial?.answerId ?? '')
  const [reasonId, setReason] = useState(initial?.reasonId ?? '')
  const [confidence, setConfidence] = useState<Confidence | ''>(initial?.confidence ?? '')
  const [text, setText] = useState(initialText)
  const ready = answerId && reasonId && confidence
  const longOptions = item.options.some((o) => o.text.length > 26)

  return (
    <div>
      <p className="q">{item.prompt}</p>
      <div className="lbl" id={`${item.id}-a`}>Your answer</div>
      <div className={`chips${longOptions ? ' col' : ''}`} role="group" aria-labelledby={`${item.id}-a`}>
        {item.options.map((o) => (
          <Chip key={o.id} selected={answerId === o.id} onClick={() => setAnswer(o.id)} disabled={locked}>
            {o.text}
          </Chip>
        ))}
      </div>
      <div className="lbl" id={`${item.id}-r`}>Why?</div>
      <div className="chips col" role="group" aria-labelledby={`${item.id}-r`}>
        {item.reasons.map((r) => (
          <Chip key={r.id} selected={reasonId === r.id} onClick={() => setReason(r.id)} disabled={locked}>
            {r.text}
          </Chip>
        ))}
      </div>
      <div className="lbl" id={`${item.id}-c`}>How sure are you?</div>
      <div className="chips" role="group" aria-labelledby={`${item.id}-c`}>
        {(Object.keys(CONFIDENCE_LABEL) as Confidence[]).map((c) => (
          <Chip key={c} selected={confidence === c} onClick={() => setConfidence(c)} disabled={locked}>
            {CONFIDENCE_LABEL[c]}
          </Chip>
        ))}
      </div>
      {allowExplain && (
        <>
          <label className="lbl" htmlFor={`${item.id}-x`} style={{ display: 'block' }}>
            Explain it in your own words <span style={{ textTransform: 'none', fontWeight: 600 }}>(optional)</span>
          </label>
          <textarea
            id={`${item.id}-x`}
            maxLength={300}
            placeholder="e.g. I picked this because…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={locked}
          />
          <div className="privacy">
            <span>AI reads this to give feedback. Your text isn't stored on our server.</span>
            <span>{text.length}/300</span>
          </div>
        </>
      )}
      {!locked && (
        <button
          type="button"
          className="btn btn-primary btn-block go"
          disabled={!ready}
          onClick={() => ready && onSubmit({ answerId, reasonId, confidence: confidence as Confidence }, text.trim())}
        >
          {ready ? submitLabel : 'Pick an answer, a reason and how sure you are'}
        </button>
      )}
    </div>
  )
}
