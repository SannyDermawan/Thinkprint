import { useState } from 'react'

/** 36-cell grid of two-dice outcomes (click a total to light up its ways) + a roll histogram. */
export default function DiceGrid() {
  const [sum, setSum] = useState(7)
  const [rolls, setRolls] = useState<number[]>(() => Array(13).fill(0))
  const [total, setTotal] = useState(0)

  const roll = (n: number) => {
    const next = [...rolls]
    for (let i = 0; i < n; i++) next[1 + Math.ceil(Math.random() * 6) + Math.floor(Math.random() * 6)]++
    setRolls(next)
    setTotal((t) => t + n)
  }
  const ways = (s: number) => 6 - Math.abs(7 - s)
  const max = Math.max(1, ...rolls)

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }} className="dice-wrap">
        <div>
          <div className="small muted" style={{ marginBottom: 6 }}>All 36 equally likely pairs (die 1 × die 2)</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 4 }}>
            {Array.from({ length: 36 }, (_, k) => {
              const a = Math.floor(k / 6) + 1
              const b = (k % 6) + 1
              const on = a + b === sum
              return (
                <button key={k} type="button" onClick={() => setSum(a + b)}
                  aria-label={`${a} and ${b}, total ${a + b}`}
                  style={{ aspectRatio: '1', border: 0, borderRadius: 8, fontSize: 12, fontWeight: 700, color: on ? '#fff' : '#23324F', background: on ? 'linear-gradient(135deg,#1F7BEA,#123EB2)' : '#EEF3FC', minHeight: 32 }}>
                  {a}+{b}
                </button>
              )
            })}
          </div>
          <p className="small" style={{ marginTop: 8 }}>
            Total <b>{sum}</b> can happen in <b>{ways(sum)}</b> of 36 ways = <b>{((100 * ways(sum)) / 36).toFixed(1)}%</b>
          </p>
        </div>
        <div>
          <div className="small muted" style={{ marginBottom: 6 }}>Totals from {total.toLocaleString()} rolls</div>
          <svg viewBox="0 0 330 180" width="100%" role="img" aria-label="Histogram of dice totals">
            {Array.from({ length: 11 }, (_, i) => {
              const s = i + 2
              const h = total ? (rolls[s] / max) * 140 : (ways(s) / 6) * 140 * 0.25
              return (
                <g key={s} onClick={() => setSum(s)} style={{ cursor: 'pointer' }}>
                  <rect x={i * 30 + 3} y={150 - h} width={24} height={h} rx={4} fill={s === sum ? '#123EB2' : '#9DB8E6'} />
                  <text x={i * 30 + 15} y={168} fontSize="11" textAnchor="middle" fill="#5B6B8C">{s}</text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>
      <div className="sim-controls">
        <button className="btn btn-primary btn-sm" onClick={() => roll(1000)}>Roll 1,000 times</button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setRolls(Array(13).fill(0)); setTotal(0) }}>Reset</button>
        <span className="small muted">Tip: click 12, then click 7.</span>
      </div>
      <style>{`@media (max-width: 640px){ .dice-wrap{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  )
}
