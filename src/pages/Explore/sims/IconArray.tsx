import { useMemo, useState } from 'react'

/** 1,000 people as dots, coloured by disease and test result (natural frequencies). */
export default function IconArray() {
  const [prev, setPrev] = useState(1) // % who have the disease
  const [sens, setSens] = useState(95) // % of sick people who test positive
  const [fpr, setFpr] = useState(5) // % of healthy people who test positive

  const { cells, tp, fp } = useMemo(() => {
    const sick = Math.round(prev * 10)
    const tp = Math.round((sick * sens) / 100)
    const fp = Math.round(((1000 - sick) * fpr) / 100)
    const cells: ('tp' | 'fn' | 'fp' | 'tn')[] = []
    for (let i = 0; i < 1000; i++) {
      if (i < tp) cells.push('tp')
      else if (i < sick) cells.push('fn')
      else if (i < sick + fp) cells.push('fp')
      else cells.push('tn')
    }
    return { cells, tp, fp }
  }, [prev, sens, fpr])
  const share = tp + fp ? (100 * tp) / (tp + fp) : 0
  const color = { tp: '#E11D48', fn: '#881337', fp: '#1D4ED8', tn: '#E6ECF7' }

  return (
    <div>
      <svg viewBox="0 0 500 200" width="100%" role="img" aria-label={`${tp} sick people and ${fp} healthy people test positive out of 1,000`}>
        {cells.map((c, i) => (
          <circle key={i} cx={(i % 50) * 10 + 5} cy={Math.floor(i / 50) * 10 + 5} r={3.8} fill={color[c]} />
        ))}
      </svg>
      <div className="legend">
        <span><i style={{ background: color.tp }} />sick, test positive ({tp})</span>
        <span><i style={{ background: color.fp }} />healthy, test positive ({fp})</span>
        <span><i style={{ background: color.fn }} />sick, test missed</span>
        <span><i style={{ background: color.tn }} />healthy, negative</span>
      </div>
      <div className="stat-row">
        <div className="stat"><div className="v">{tp + fp}</div><div className="k">people test positive</div></div>
        <div className="stat"><div className="v">{tp}</div><div className="k">of them are really sick</div></div>
        <div className="stat"><div className="v" style={{ color: '#E11D48' }}>{share.toFixed(0)}%</div><div className="k">chance a positive is really sick</div></div>
      </div>
      <div style={{ display: 'grid', gap: 6, marginTop: 12 }}>
        <label className="small"><b>How common is the disease?</b> {prev}% ({Math.round(prev * 10)} in 1,000)
          <input type="range" min={0.5} max={30} step={0.5} value={prev} onChange={(e) => setPrev(Number(e.target.value))} />
        </label>
        <label className="small"><b>Sick people the test catches:</b> {sens}%
          <input type="range" min={50} max={100} value={sens} onChange={(e) => setSens(Number(e.target.value))} />
        </label>
        <label className="small"><b>Healthy people wrongly flagged:</b> {fpr}%
          <input type="range" min={0} max={20} value={fpr} onChange={(e) => setFpr(Number(e.target.value))} />
        </label>
      </div>
      <div className="sim-controls">
        <button className="btn btn-ghost btn-sm" onClick={() => { setPrev(1); setSens(95); setFpr(5) }}>Reset to Ana's test</button>
        <button className="btn btn-ghost btn-sm" onClick={() => setPrev(20)}>What if 20% had it?</button>
      </div>
    </div>
  )
}
