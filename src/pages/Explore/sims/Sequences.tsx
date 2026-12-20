import { useState } from 'react'

/** Every exact 6-flip sequence: tally how often each of the 64 shows up. */
const ALL = Array.from({ length: 64 }, (_, n) =>
  Array.from({ length: 6 }, (_, b) => ((n >> (5 - b)) & 1 ? 'T' : 'H')).join(''),
)
const A = 'HHHHHH'
const B = 'HTTHTH'

export default function Sequences() {
  const [counts, setCounts] = useState<number[]>(() => Array(64).fill(0))
  const [total, setTotal] = useState(0)
  const [mixed, setMixed] = useState(0)

  const run = (n: number) => {
    const next = [...counts]
    let mixedCount = 0
    for (let i = 0; i < n; i++) {
      const k = Math.floor(Math.random() * 64)
      next[k]++
      const s = ALL[k]
      const h = [...s].filter((c) => c === 'H').length
      if (h >= 2 && h <= 4) mixedCount++
    }
    setCounts(next)
    setTotal((t) => t + n)
    setMixed((m) => m + mixedCount)
  }
  const reset = () => {
    setCounts(Array(64).fill(0))
    setTotal(0)
    setMixed(0)
  }
  const max = Math.max(1, ...counts)
  const ia = ALL.indexOf(A)
  const ib = ALL.indexOf(B)

  return (
    <div>
      <svg viewBox="0 0 640 200" width="100%" role="img" aria-label="Bar chart of how often each of the 64 sequences appeared">
        {counts.map((c, i) => {
          const h = (c / max) * 170
          const hl = i === ia || i === ib
          return (
            <rect key={i} x={i * 10 + 1} y={190 - h} width={8} height={h} rx={2}
              fill={i === ia ? '#F43F5E' : i === ib ? '#10B981' : hl ? '#1F7BEA' : '#9DB8E6'} />
          )
        })}
        <line x1="0" x2="640" y1="190" y2="190" stroke="#D6E0F2" />
      </svg>
      <div className="legend">
        <span><i style={{ background: '#F43F5E' }} />HHHHHH (looks "too neat")</span>
        <span><i style={{ background: '#10B981' }} />HTTHTH (looks "random")</span>
        <span><i style={{ background: '#9DB8E6' }} />the other 62 exact sequences</span>
      </div>
      <div className="stat-row">
        <div className="stat"><div className="v">{total ? counts[ia] : '—'}</div><div className="k">times HHHHHH came up</div></div>
        <div className="stat"><div className="v">{total ? counts[ib] : '—'}</div><div className="k">times HTTHTH came up</div></div>
        <div className="stat"><div className="v">{total ? ((100 * mixed) / total).toFixed(0) + '%' : '—'}</div><div className="k">were "some mix" (2–4 heads)</div></div>
      </div>
      <p className="small muted" style={{ marginTop: 10 }}>
        "Some mix of heads and tails" is common because it covers 50 different sequences. Any one exact sequence, neat or messy, is 1 in 64.
      </p>
      <div className="sim-controls">
        <button className="btn btn-primary btn-sm" onClick={() => run(6400)}>Run 6,400 sequences</button>
        <button className="btn btn-ghost btn-sm" onClick={reset}>Reset</button>
      </div>
    </div>
  )
}
