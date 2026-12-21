import { useState, type ComponentType } from 'react'
import { motion } from 'framer-motion'
import { AppShell } from '../../components/AppShell'
import { Decor } from '../../components/Decor'
import { FamilyThumb, Mascot, MascotSay, StatusBadge } from '../../components/ui'
import { ThreeTier } from '../../components/ThreeTier'
import { askTutor, RESTING_TEXT, type TutorMessage } from '../../lib/ai'
import { FAMILIES, familyById, recheckFor } from '../../lib/bank'
import { classifyItem } from '../../lib/classify'
import { checkSummary } from '../../lib/effective'
import { go } from '../../lib/router'
import { setState, useStore } from '../../lib/store'
import type { FamilyId } from '../../lib/types'
import CoinStreaks from './sims/CoinStreaks'
import DiceGrid from './sims/DiceGrid'
import IconArray from './sims/IconArray'
import SampleSize from './sims/SampleSize'
import Sequences from './sims/Sequences'
import Venn from './sims/Venn'

const SIMS: Record<FamilyId, { title: string; how: string; Sim: ComponentType; starters: string[] }> = {
  gamblers: {
    title: 'Does the coin remember?',
    how: 'We flip a fair coin thousands of times and only look at the flip right after 5 heads in a row. If tails were "due", that number would be well above 50%.',
    Sim: CoinStreaks,
    starters: ["Why doesn't the coin remember?", "Doesn't it have to even out eventually?"],
  },
  representativeness: {
    title: 'Does random have a look?',
    how: 'We generate thousands of 6-flip sequences and count every exact one. Watch the "too neat" one and the "random-looking" one.',
    Sim: Sequences,
    starters: ['Why does HHHHHH feel less likely?', 'So is 1-2-3-4-5-6 a smart lottery ticket?'],
  },
  equiprobability: {
    title: 'Are all totals equal?',
    how: 'Every pair of dice is equally likely. Click a total to light up the pairs that make it, then roll a thousand times.',
    Sim: DiceGrid,
    starters: ['Why are 7 and 12 not 50/50?', 'Is HT different from TH?'],
  },
  small_numbers: {
    title: 'Small hospital, big hospital',
    how: 'Each baby is a girl with 50% chance. Slide the hospital size and simulate a year: how many days have over 70% girls?',
    Sim: SampleSize,
    starters: ['Why do small samples jump around?', 'How big is big enough?'],
  },
  base_rate: {
    title: '1,000 people, one test',
    how: 'Each dot is a person. Red dots are sick people who test positive; blue dots are healthy people the test wrongly flags. Count which group is bigger.',
    Sim: IconArray,
    starters: ['Why is it only 16% if the test is 95% accurate?', 'When would a positive test be convincing?'],
  },
  conjunction: {
    title: 'Can more detail be more likely?',
    how: 'Move the sliders. The red circle (teacher AND runs the club) sits inside the blue one (teacher).',
    Sim: Venn,
    starters: ['Why does the detailed story feel more likely?', 'Is this the same as the Linda problem?'],
  },
}

function Tutor({ family }: { family: FamilyId }) {
  const [log, setLog] = useState<TutorMessage[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [resting, setResting] = useState(false)
  const send = async (text: string) => {
    const q = text.trim().slice(0, 400)
    if (!q || busy) return
    const next: TutorMessage[] = [...log, { role: 'user', content: q }]
    setLog(next)
    setInput('')
    setBusy(true)
    const reply = await askTutor(family, next.slice(-6))
    setBusy(false)
    if (reply === 'resting') {
      setResting(true)
      setLog(next)
      return
    }
    setResting(false)
    setLog([...next, { role: 'assistant' as const, content: reply }].slice(-6))
  }
  return (
    <div className="card tutor">
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <Mascot mood="curious" size={44} />
        <div>
          <b>Ask the tutor</b>
          <div className="tiny muted">AI tutor for this simulation only. Short answers, no judgment.</div>
        </div>
      </div>
      <div className="tutor-log" aria-live="polite">
        {log.map((m, i) => (
          <div key={i} className={`bubble ${m.role === 'user' ? 'user' : 'bot'}`}>{m.content}</div>
        ))}
        {busy && <div className="bubble bot">Thinking…</div>}
        {resting && <div className="bubble bot">{RESTING_TEXT} Try the simulation buttons above, they answer the same question with real numbers.</div>}
      </div>
      {log.length === 0 && (
        <div className="chips" style={{ marginBottom: 10 }}>
          {SIMS[family].starters.map((s) => (
            <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
          ))}
        </div>
      )}
      <form className="input-row" onSubmit={(e) => { e.preventDefault(); send(input) }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={400} placeholder="Ask a question about this idea…" aria-label="Question for the tutor" />
        <button className="btn btn-primary btn-sm" disabled={!input.trim() || busy}>Ask</button>
      </form>
      <p className="tiny muted" style={{ marginTop: 6 }}>Your question goes to the AI only to answer it; it isn't stored on our server.</p>
    </div>
  )
}

export function ExploreIndex() {
  const saved = useStore()
  const s = checkSummary(saved)
  const hasCheck = s.results.length > 0
  const done = FAMILIES.filter((f) => saved.rechecks[f.id]).length
  const next = FAMILIES.find((f) => !saved.rechecks[f.id] && s.families[f.id] === 'misconception') ?? FAMILIES.find((f) => !saved.rechecks[f.id]) ?? FAMILIES[0]
  const R = 34
  const C = 2 * Math.PI * R
  return (
    <AppShell active="explore" crumb="Explore · 6 simulations" title="Break the myths, one experiment at a time" actions={<span className="q-pill">{done}/6 re-checked</span>}>
      <div className="stack">
        <div className="ex-hero">
          <Decor variant="band" />
          <div className="ex-hero-body">
            <span className="eyebrow light">Your lab</span>
            <h2>6 experiments. 6 myths to break.</h2>
            <div className="ex-hero-meta">
              <span>~2 min each</span><span>Live simulation</span><span>AI tutor</span><span>Fresh re-check</span>
            </div>
            <div className="ex-hero-row">
              <svg width="84" height="84" viewBox="0 0 84 84" className="ring" aria-label={`${done} of 6 re-checked`}>
                <circle cx="42" cy="42" r={R} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="8" />
                <motion.circle cx="42" cy="42" r={R} fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - done / 6) }} transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }} transform="rotate(-90 42 42)" />
                <text x="42" y="48" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">{done}/6</text>
              </svg>
              <div>
                <div className="tiny" style={{ color: '#7dd3fc', fontFamily: 'var(--mono)', letterSpacing: '.1em' }}>{hasCheck && s.families[next.id] === 'misconception' ? 'START HERE · YOUR MISCONCEPTION' : 'UP NEXT'}</div>
                <b style={{ fontSize: 18 }}>{SIMS[next.id].title}</b>
                <div><button className="btn btn-white btn-sm" style={{ marginTop: 8 }} onClick={() => go(`/explore/${next.id}`)}>Start experiment →</button></div>
              </div>
            </div>
          </div>
          <div className="ex-hero-art" aria-hidden>
            <img src="/img/gamblers.webp" alt="" />
            <img src="/img/equiprobability.webp" alt="" />
            <img src="/img/base_rate.webp" alt="" />
          </div>
        </div>

        <div className="explore-grid">
          {FAMILIES.map((f, i) => {
            const re = saved.rechecks[f.id]
            const after = re ? classifyItem(recheckFor(f.id), re).status : null
            const before = s.families[f.id]
            return (
              <motion.button
                key={f.id}
                className={`ex-card${after ? ' done' : ''}`}
                onClick={() => go(`/explore/${f.id}`)}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <span className="ex-img">
                  <img src={`/img/${f.id}.webp`} alt="" loading="lazy" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} />
                  <span className="ex-num">0{i + 1}</span>
                  {after && <span className="ex-done">✓ Re-checked</span>}
                </span>
                <span className="ex-body">
                  <span className="ex-myth"><span>Myth</span>“{f.short}”</span>
                  <b>{SIMS[f.id].title}</b>
                  <span className="small muted">{f.name}</span>
                  <span className="ex-status">
                    {hasCheck || after ? (
                      <>
                        <span className="tiny muted">Before</span> <StatusBadge status={before} />
                        <span className="ex-arrow">→</span>
                        <span className="tiny muted">After</span> <StatusBadge status={after} />
                      </>
                    ) : (
                      <span className="tiny muted">Not started</span>
                    )}
                  </span>
                  <span className="ex-cta">{after ? 'Open again' : 'Start experiment'} →</span>
                </span>
              </motion.button>
            )
          })}
        </div>
      </div>
    </AppShell>
  )
}

export default function Explore({ family }: { family: FamilyId }) {
  const saved = useStore()
  const f = familyById(family)
  const sim = SIMS[family]
  const before = checkSummary(saved).families[family]
  const recheck = recheckFor(family)
  const recheckResp = saved.rechecks[family]
  const after = recheckResp ? classifyItem(recheck, recheckResp) : null
  const idx = FAMILIES.findIndex((x) => x.id === family)
  const nextFamily = FAMILIES[(idx + 1) % FAMILIES.length]

  return (
    <AppShell
      active="explore"
      crumb={`Explore / ${f.name}`}
      title={sim.title}
      actions={<button className="btn btn-ghost btn-sm hide-sm" onClick={() => go('/explore')}>All simulations</button>}
    >
        <div className="belief-bar">
          <FamilyThumb id={family} size={52} />
          <p><b>The belief:</b> {f.belief}</p>
        </div>
        <div className="sim-shell">
          <div>
            <div className="sim panel">
              <p className="small muted" style={{ marginBottom: 14 }}>{sim.how}</p>
              <sim.Sim />
            </div>
            <div className="panel idea-panel" style={{ marginTop: 18 }}>
              <Mascot mood="thinking" size={56} />
              <div>
                <span className="eyebrow">The idea</span>
                <p style={{ marginTop: 6, fontWeight: 600 }}>{f.idea}</p>
              </div>
            </div>
          </div>
          <div>
            <div className="card">
              <span className="eyebrow">Re-check (new question, same idea)</span>
              <div className="before-after" style={{ margin: '10px 0 4px' }}>
                <span className="small muted">Before:</span> <StatusBadge status={before} />
                <span className="small muted">After:</span> <StatusBadge status={after?.status ?? null} />
              </div>
              <ThreeTier
                key={recheckResp ? 'done' : 'open'}
                item={recheck}
                initial={recheckResp}
                locked={!!recheckResp}
                submitLabel="Check my thinking"
                onSubmit={(r) => setState((st) => ({ ...st, rechecks: { ...st.rechecks, [family]: r } }))}
              />
              {after && (
                <div style={{ marginTop: 14 }}>
                  <MascotSay mood={after.status === 'understands' ? 'cheer' : after.status === 'fragile' ? 'happy' : 'curious'} size={52}>
                    {after.status === 'understands'
                      ? before === 'misconception' ? <><b>Myth broken.</b> You moved from a misconception to real understanding.</> : <><b>Nice, that idea is yours now.</b></>
                      : after.status === 'fragile' ? <>Right answer and reason, but you were <b>guessing</b>. One more run of the simulation may help.</>
                      : <>Interesting, a lot of people still think this way. <b>Let's test it again.</b></>}
                  </MascotSay>
                </div>
              )}
              {after && (
                <div className="ai-box" style={{ borderColor: after.status === 'understands' ? '#10B981' : '#1D4ED8' }}>
                  <span className="tag">Why</span>
                  {recheck.explain}
                  <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setState((st) => { const r = { ...st.rechecks }; delete r[family]; return { ...st, rechecks: r } })}>Try again</button>
                    <button className="btn btn-primary btn-sm" onClick={() => go(`/explore/${nextFamily.id}`)}>Next: {nextFamily.name} →</button>
                  </div>
                </div>
              )}
            </div>
            <Tutor key={family} family={family} />
            <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => go('/result')}>← My Thinkprint</button>
              <button className="btn btn-ghost btn-sm" onClick={() => go('/explore')}>All simulations</button>
            </div>
          </div>
        </div>
    </AppShell>
  )
}
