import { useState } from 'react'

/** Interactive Venn: "teacher AND runs the club" can never be bigger than "teacher". */
export default function Venn() {
  const [teachers, setTeachers] = useState(60) // out of 1,000 people like Leon
  const [clubShare, setClubShare] = useState(30) // % of those teachers who run a robotics club
  const both = Math.round((teachers * clubShare) / 100)
  const rA = 30 + Math.sqrt(teachers) * 9
  const rB = Math.max(6, Math.sqrt(both) * 9)

  return (
    <div>
      <svg viewBox="0 0 520 260" width="100%" role="img" aria-label={`${teachers} teachers, of whom ${both} run the club`}>
        <rect x="4" y="4" width="512" height="252" rx="18" fill="#F5F8FF" stroke="#D6E0F2" />
        <text x="18" y="26" fontSize="12" fill="#5B6B8C">1,000 people who match Leon's description</text>
        <circle cx="240" cy="140" r={rA} fill="rgba(31,123,234,.85)" />
        <text x="240" y={140 - rA + 20} fontSize="13" fill="#fff" textAnchor="middle" fontWeight="700">Teacher: {teachers}</text>
        <circle cx="240" cy={140 + rA - rB - 8} r={rB} fill="#E11D48" stroke="#fff" strokeWidth="2" />
        <text x={240 + rB + 10} y={140 + rA - rB - 4} fontSize="12.5" fill="#0B1B3F" fontWeight="700">
          Teacher AND runs club: {both}
        </text>
      </svg>
      <div className="stat-row">
        <div className="stat"><div className="v">{(teachers / 10).toFixed(1)}%</div><div className="k">P(teacher)</div></div>
        <div className="stat"><div className="v" style={{ color: '#E11D48' }}>{(both / 10).toFixed(1)}%</div><div className="k">P(teacher AND runs club)</div></div>
        <div className="stat"><div className="v">{both <= teachers ? 'Always ≤' : '>'}</div><div className="k">however you move the sliders</div></div>
      </div>
      <div style={{ display: 'grid', gap: 6, marginTop: 12 }}>
        <label className="small"><b>Teachers among them:</b> {teachers}
          <input type="range" min={5} max={300} value={teachers} onChange={(e) => setTeachers(Number(e.target.value))} />
        </label>
        <label className="small"><b>Share of those teachers who run a robotics club:</b> {clubShare}%
          <input type="range" min={0} max={100} value={clubShare} onChange={(e) => setClubShare(Number(e.target.value))} />
        </label>
      </div>
      <p className="small muted" style={{ marginTop: 8 }}>Even at 100%, the red circle only grows to fill the blue one. It can never be bigger.</p>
    </div>
  )
}
