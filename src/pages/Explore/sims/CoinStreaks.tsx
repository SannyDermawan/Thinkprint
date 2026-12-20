import { useRef, useState } from 'react'

/** Flip a fair coin thousands of times and look only at what happens right after 5 heads in a row. */
export default function CoinStreaks() {
  const [flips, setFlips] = useState(0)
  const [streaks, setStreaks] = useState(0)
  const [tailsAfter, setTailsAfter] = useState(0)
  const [recent, setRecent] = useState<boolean[]>([])
  const run = useRef(0) // current heads run length, kept across batches

  const flipMany = (n: number) => {
    let s = 0
    let t = 0
    let runLen = run.current
    const tail: boolean[] = []
    for (let i = 0; i < n; i++) {
      const heads = Math.random() < 0.5
      if (runLen >= 5) {
        s++
        if (!heads) t++
      }
      runLen = heads ? runLen + 1 : 0
      if (i >= n - 60) tail.push(heads)
    }
    run.current = runLen
    setFlips((f) => f + n)
    setStreaks((x) => x + s)
    setTailsAfter((x) => x + t)
    setRecent(tail)
  }

  const reset = () => {
    run.current = 0
    setFlips(0)
    setStreaks(0)
    setTailsAfter(0)
    setRecent([])
  }
  const pct = streaks ? (100 * tailsAfter) / streaks : 0

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, minHeight: 60 }} aria-label="Last 60 flips">
        {recent.length === 0 && <p className="muted small">Press a button to start flipping. H = heads, T = tails.</p>}
        {recent.map((h, i) => (
          <span key={i} style={{ width: 22, height: 22, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 800, color: '#fff', background: h ? 'linear-gradient(135deg,#1F7BEA,#123EB2)' : 'linear-gradient(135deg,#10B981,#047857)' }}>
            {h ? 'H' : 'T'}
          </span>
        ))}
      </div>
      <div className="stat-row">
        <div className="stat"><div className="v">{flips.toLocaleString()}</div><div className="k">flips so far</div></div>
        <div className="stat"><div className="v">{streaks.toLocaleString()}</div><div className="k">times we saw 5+ heads in a row</div></div>
        <div className="stat"><div className="v">{streaks ? pct.toFixed(1) + '%' : '—'}</div><div className="k">next flip was tails</div></div>
      </div>
      <div style={{ marginTop: 14 }}>
        <div className="small muted" style={{ marginBottom: 6 }}>Tails right after a streak of 5 heads</div>
        <div style={{ position: 'relative', height: 22, background: '#e6ecf7', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(135deg,#10B981,#047857)', transition: 'width 300ms' }} />
          <div style={{ position: 'absolute', left: '50%', top: -2, bottom: -2, width: 2, background: '#0B1B3F' }} title="50%" />
        </div>
        <div className="tiny muted" style={{ display: 'flex', justifyContent: 'space-between' }}><span>0%</span><span>50%</span><span>100%</span></div>
      </div>
      <div className="sim-controls">
        <button className="btn btn-primary btn-sm" onClick={() => flipMany(1000)}>Run 1,000 flips</button>
        <button className="btn btn-ghost btn-sm" onClick={() => flipMany(10000)}>Run 10,000</button>
        <button className="btn btn-ghost btn-sm" onClick={reset}>Reset</button>
      </div>
    </div>
  )
}
