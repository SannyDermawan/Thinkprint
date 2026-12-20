import { useMemo, useState } from 'react'

/** One year of births at a hospital of size n: how many days had more than 70% girls? */
function simulateYear(n: number) {
  const pcts: number[] = []
  let extreme = 0
  for (let d = 0; d < 365; d++) {
    let girls = 0
    for (let b = 0; b < n; b++) if (Math.random() < 0.5) girls++
    const p = girls / n
    pcts.push(p)
    if (p > 0.7) extreme++
  }
  return { pcts, extreme }
}

export default function SampleSize() {
  const [n, setN] = useState(10)
  const [seed, setSeed] = useState(0)
  const year = useMemo(() => simulateYear(n), [n, seed])
  const bins = Array(20).fill(0)
  for (const p of year.pcts) bins[Math.min(19, Math.floor(p * 20))]++
  const max = Math.max(1, ...bins)

  return (
    <div>
      <label className="small" htmlFor="n" style={{ fontWeight: 700 }}>
        Babies born per day: {n}
      </label>
      <input id="n" type="range" min={5} max={500} step={5} value={n} onChange={(e) => setN(Number(e.target.value))} />
      <div className="tiny muted" style={{ display: 'flex', justifyContent: 'space-between' }}><span>5 (village clinic)</span><span>500 (huge hospital)</span></div>
      <svg viewBox="0 0 400 170" width="100%" role="img" aria-label="Histogram of the daily share of girls over a year" style={{ marginTop: 8 }}>
        {bins.map((c, i) => {
          const h = (c / max) * 130
          const extreme = i >= 14
          return <rect key={i} x={i * 20 + 1} y={140 - h} width={18} height={h} rx={3} fill={extreme ? '#E11D48' : '#1F7BEA'} />
        })}
        <line x1={280} x2={280} y1={0} y2={145} stroke="#0B1B3F" strokeDasharray="4 3" />
        <text x={284} y={12} fontSize="11" fill="#0B1B3F">70%</text>
        {[0, 25, 50, 75, 100].map((p) => (
          <text key={p} x={p * 4} y={160} fontSize="10.5" fill="#5B6B8C" textAnchor={p === 0 ? 'start' : p === 100 ? 'end' : 'middle'}>{p}%</text>
        ))}
      </svg>
      <div className="stat-row">
        <div className="stat"><div className="v" style={{ color: '#E11D48' }}>{year.extreme}</div><div className="k">days with over 70% girls (of 365)</div></div>
        <div className="stat"><div className="v">{(Math.min(...year.pcts) * 100).toFixed(0)}–{(Math.max(...year.pcts) * 100).toFixed(0)}%</div><div className="k">range of daily share</div></div>
        <div className="stat"><div className="v">50%</div><div className="k">true chance per baby</div></div>
      </div>
      <div className="sim-controls">
        <button className="btn btn-primary btn-sm" onClick={() => setSeed((s) => s + 1)}>Run another year</button>
        <button className="btn btn-ghost btn-sm" onClick={() => setN(10)}>10 per day</button>
        <button className="btn btn-ghost btn-sm" onClick={() => setN(100)}>100 per day</button>
      </div>
    </div>
  )
}
