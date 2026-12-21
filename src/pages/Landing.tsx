import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import { ThreeTier } from '../components/ThreeTier'
import { CountUp, LogoMark, Mascot, Reveal, STATUS_HINT, STATUS_LABEL, StatusBadge } from '../components/ui'
import { CHECK_ITEMS, FAMILIES, itemById, SOURCES } from '../lib/bank'
import { classifyItem, FAMILY_IDS, summarize } from '../lib/classify'
import { makePersonas } from '../lib/personas'
import { go, goSection } from '../lib/router'
import { setState } from '../lib/store'
import type { Confidence, FamilyId, ItemResult, Status } from '../lib/types'
import CoinStreaks from './Explore/sims/CoinStreaks'
import { Decor } from '../components/Decor'

const evalFiles = import.meta.glob('../content/ai-eval-result.json', { eager: true }) as Record<string, { default: { total: number; scored: number; correct: number; misconHit: number; misconTotal: number; runAt: string } }>
const AI_EVAL = Object.values(evalFiles)[0]?.default ?? null
const TEST_COUNT = 74

const HERO_ITEM = itemById('gf1')
const fadeUp = (d: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay: d, ease: [0.2, 0.8, 0.2, 1] as const },
})

/* ---------------- Hero: same answer, different understanding ---------------- */

const HERO_STUDENTS: { who: string; answer: string; reason: string; conf: string; status: Status }[] = [
  { who: 'Emma', answer: '50%', reason: 'Each flip is independent', conf: 'Very sure', status: 'understands' },
  { who: 'Lukas', answer: '50%', reason: 'Each flip is independent', conf: 'Guessing', status: 'fragile' },
  { who: 'Sofia', answer: '50%', reason: 'Heads is on a streak', conf: 'Very sure', status: 'misconception' },
]

function HeroBoard() {
  const reduce = useReducedMotion()
  const [view, setView] = useState<'quiz' | 'tp'>('quiz')
  const [auto, setAuto] = useState(true)
  useEffect(() => {
    if (!auto || reduce) return
    const t = setInterval(() => setView((v) => (v === 'quiz' ? 'tp' : 'quiz')), 2800)
    return () => clearInterval(t)
  }, [auto, reduce])
  const pick = (v: 'quiz' | 'tp') => {
    setAuto(false)
    setView(v)
  }
  return (
    <motion.div className="hero-board" {...fadeUp(0.35)}>
      <div className="hb-q">
        <div className="hb-q-top">
          <span className="hb-tag">Same question</span>
          <span className="hb-streak" aria-hidden>
            {['H', 'H', 'H', 'H', 'H'].map((c, i) => (
              <motion.span key={i} className="hb-coin" initial={{ opacity: 0, y: -10, rotateY: 90 }} animate={{ opacity: 1, y: 0, rotateY: 0 }} transition={{ delay: 0.5 + i * 0.08, duration: 0.35 }}>{c}</motion.span>
            ))}
            <span className="hb-coin next">?</span>
          </span>
        </div>
        5 heads in a row. Chance the next flip is tails?
      </div>
      <div className="hb-rows">
        {HERO_STUDENTS.map((s, i) => (
          <div key={s.who} className="hb-row">
            <span className="hb-avatar" aria-hidden>{s.who[0]}</span>
            <span className="hb-mid">
              <b>{s.who}</b>
              <span className="hb-chips">
                <span className="hb-chip ans">{s.answer}</span>
                <span className="hb-chip">{s.reason}</span>
                <span className="hb-chip">{s.conf}</span>
              </span>
            </span>
            <span className="hb-out">
              <AnimatePresence mode="wait" initial={false}>
                {view === 'quiz' ? (
                  <motion.span key="q" className="hb-quiz" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22, delay: i * 0.08 }}>
                    ✓ Correct
                  </motion.span>
                ) : (
                  <motion.span key="t" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22, delay: i * 0.08 }}>
                    <StatusBadge status={s.status} />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </div>
        ))}
      </div>
      <div className="hb-foot">
        <div className="seg" role="tablist" aria-label="Compare views">
          <button role="tab" aria-selected={view === 'quiz'} className={view === 'quiz' ? 'on' : ''} onClick={() => pick('quiz')}>A quiz sees</button>
          <button role="tab" aria-selected={view === 'tp'} className={view === 'tp' ? 'on' : ''} onClick={() => pick('tp')}>Thinkprint sees</button>
        </div>
        <b className="hb-score">{view === 'quiz' ? '3/3 correct' : '1/3 understands'}</b>
      </div>
    </motion.div>
  )
}

/* ---------------- Try it: one real question ---------------- */

function tryMessage(r: ItemResult) {
  if (r.status === 'understands') return 'Right answer, right reason, and you knew it.'
  if (r.status === 'fragile') return 'Right, but you were guessing. That is fragile, not mastered.'
  if (r.rightAnswerWrongReason) return 'Right answer, wrong idea. A quiz would mark you correct.'
  if (r.status === 'misconception') return "A confident idea that leads somewhere else: the gambler's fallacy."
  return "You haven't met this idea yet, and you were honest about it."
}

function TryCard() {
  const [result, setResult] = useState<ItemResult | null>(null)
  return (
    <div className="app-card try-card">
      <div className="app-top">
        <div className="logo"><LogoMark /> Thinkprint</div>
        <span className="q-pill">Question 1 of 12</span>
      </div>
      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div key="q" exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
            <ThreeTier
              item={HERO_ITEM}
              onSubmit={(r) => {
                setResult(classifyItem(HERO_ITEM, r))
                setState((s) => ({ ...s, heroDone: true }))
              }}
            />
          </motion.div>
        ) : (
          <motion.div key="r" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }} style={{ paddingTop: 12 }}>
            <div className="verdicts">
              <div className="verdict quiz">
                <span>A quiz says</span>
                <b>{result.answerCorrect ? '✓ Correct' : '✕ Wrong'}</b>
              </div>
              <div className={`verdict tp ${result.status}`}>
                <span>Thinkprint says</span>
                <b>{STATUS_LABEL[result.status]}</b>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 16 }}>
              <Mascot mood={result.status === 'understands' ? 'happy' : 'curious'} size={48} />
              <p style={{ fontWeight: 700, fontSize: 17 }}>{tryMessage(result)}</p>
            </div>
            <p className="small muted" style={{ marginTop: 8 }}>{HERO_ITEM.explain}</p>
            <button className="btn btn-primary btn-block go" onClick={() => go('/check')}>Run the full check · 12 questions</button>
            <button className="btn btn-ghost btn-block" style={{ marginTop: 8 }} onClick={() => setResult(null)}>Try another combination</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------------- How it works: interactive rule explorer ---------------- */

function Toggle({ on, set, yes, no }: { on: boolean; set: (v: boolean) => void; yes: string; no: string }) {
  return (
    <div className="seg">
      <button className={on ? 'on' : ''} aria-pressed={on} onClick={() => set(true)}>{yes}</button>
      <button className={!on ? 'on' : ''} aria-pressed={!on} onClick={() => set(false)}>{no}</button>
    </div>
  )
}

function RuleExplorer() {
  const [answerOk, setAnswerOk] = useState(true)
  const [reasonOk, setReasonOk] = useState(false)
  const [conf, setConf] = useState<Confidence>('very')
  const r = classifyItem(HERO_ITEM, { answerId: answerOk ? 'b' : 'a', reasonId: reasonOk ? 'r2' : 'r1', confidence: conf })
  return (
    <div className="rules">
      <div className="rules-inputs">
        <div className="rule-step">
          <span className="rule-n">1</span>
          <div><b>Answer</b><span>What you think</span></div>
          <Toggle on={answerOk} set={setAnswerOk} yes="Right" no="Wrong" />
        </div>
        <div className="rule-step">
          <span className="rule-n">2</span>
          <div><b>Why</b><span>The idea behind it</span></div>
          <Toggle on={reasonOk} set={setReasonOk} yes="Right idea" no="Misconception" />
        </div>
        <div className="rule-step">
          <span className="rule-n">3</span>
          <div><b>How sure</b><span>Belief or guess?</span></div>
          <div className="seg">
            {(['guess', 'fairly', 'very'] as Confidence[]).map((c) => (
              <button key={c} className={conf === c ? 'on' : ''} aria-pressed={conf === c} onClick={() => setConf(c)}>
                {c === 'guess' ? 'Guess' : c === 'fairly' ? 'Fairly' : 'Very'}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="rules-arrow" aria-hidden>→</div>
      <div aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div key={`${r.status}${r.rightAnswerWrongReason}`} className={`rules-out ${r.status}`} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.2 }}>
            <span className="tiny">Diagnosis</span>
            <b>{STATUS_LABEL[r.status]}</b>
            <p>{STATUS_HINT[r.status]}</p>
            {r.rightAnswerWrongReason && <span className="ro-flag">A quiz marks this ✓</span>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ---------------- Six misconceptions: flip cards with 3D renders ---------------- */

const SCENARIOS: Record<FamilyId, { q: string; trap: string; truth: string }> = {
  gamblers: { q: 'A coin lands heads 5 times in a row. Next flip?', trap: '“Tails is due now”', truth: 'Still exactly 50%' },
  representativeness: { q: 'Lottery ticket 1-2-3-4-5-6 or 4-15-23-31-38-47?', trap: '“The random-looking one”', truth: 'Exactly the same chance' },
  equiprobability: { q: 'Two dice: is a total of 7 or 12 more likely?', trap: '“Both are equally likely”', truth: '7 is six times more likely' },
  small_numbers: { q: 'Which has more days with 70%+ girls born: a small clinic or a big hospital?', trap: '“Size doesn’t matter”', truth: 'The small clinic, by far' },
  base_rate: { q: 'Rare disease, 95%-accurate test, positive result. Chance she’s sick?', trap: '“About 95%”', truth: 'Only about 16%' },
  conjunction: { q: 'Leon builds robots. Is he a teacher, or a teacher who runs the robot club?', trap: '“The detailed one”', truth: 'Just “teacher”, always' },
}

function MisconceptionCard({ id, i }: { id: FamilyId; i: number }) {
  const f = FAMILIES.find((x) => x.id === id)!
  const sc = SCENARIOS[id]
  const [flipped, setFlipped] = useState(false)
  return (
    <Reveal delay={(i % 3) * 0.06}>
      <div className={`flip${flipped ? ' on' : ''}`}>
        <button className="flip-inner" onClick={() => setFlipped(!flipped)} aria-pressed={flipped} aria-label={`${f.name}. ${sc.q} ${flipped ? sc.truth + '. ' + f.idea : 'Most people say ' + sc.trap}`}>
          <span className="flip-face front">
            <span className="flip-top">
              <span className="flip-img"><img src={`/img/${id}.webp`} alt="" loading="lazy" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} /></span>
              <span className="flip-badge">0{i + 1}</span>
            </span>
            <span className="flip-text">
              <b>{f.name}</b>
              <span className="flip-q">{sc.q}</span>
              <span className="flip-trap"><span className="ft-k">Most people say</span>{sc.trap}</span>
              <span className="flip-hint">Tap to see the truth ↻</span>
            </span>
          </span>
          <span className="flip-face back">
            <span className="flip-n">Reality</span>
            <span className="flip-truth">✓ {sc.truth}</span>
            <span className="flip-idea">{f.idea}</span>
            <span className="flip-hint dark">Tap to flip back ↻</span>
            <img className="flip-back-img" src={`/img/${id}.webp`} alt="" loading="lazy" />
          </span>
        </button>
        <button className="flip-link" onClick={() => go(`/explore/${id}`)}>Test it in the simulation →</button>
      </div>
    </Reveal>
  )
}

/* ---------------- Method ---------------- */

function personaRows() {
  const personas = makePersonas(CHECK_ITEMS.length)
  return personas.map((p) => {
    const s = summarize(CHECK_ITEMS, Object.fromEntries(CHECK_ITEMS.map((it, i) => [it.id, p.respond(it, i)])))
    const ok = p.expected ? FAMILY_IDS.every((f) => s.families[f] === p.expected!.families[f]) && s.rightAnswers === p.expected.rightAnswers && s.realUnderstanding === p.expected.realUnderstanding : null
    return { p, s, ok }
  })
}

function PersonaTable({ rows }: { rows: ReturnType<typeof personaRows> }) {
  return (
    <div className="table-wrap">
      <table className="method-table">
        <thead><tr><th>Virtual student</th><th>Right / Real</th><th>Diagnosis per family</th><th>Expected?</th></tr></thead>
        <tbody>
          {rows.map(({ p, s, ok }) => (
            <tr key={p.id}>
              <td><b>{p.name}</b><div className="tiny muted">{p.description}</div></td>
              <td style={{ whiteSpace: 'nowrap' }}>{s.rightAnswers}/12 · {s.realUnderstanding}/12</td>
              <td>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {FAMILY_IDS.map((f) => (
                    <span key={f} title={FAMILIES.find((x) => x.id === f)!.name} className={`badge ${s.families[f]}`} style={{ padding: '3px 8px', fontSize: 11.5 }}>
                      {FAMILIES.find((x) => x.id === f)!.name.split(' ')[0]}
                    </span>
                  ))}
                </div>
              </td>
              <td>{ok === null ? <span className="tiny muted">random, sanity check</span> : ok ? <span className="badge understands">Match</span> : <span className="badge misconception">Mismatch</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Accordion({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="acc">
      <summary>{title}<span aria-hidden>+</span></summary>
      <div className="acc-body">{children}</div>
    </details>
  )
}

/* ---------------- Teachers: animated mini class map ---------------- */

const SHORT: Record<Status, string> = { understands: '✓', fragile: '~', misconception: '!', unknown: '?' }

function MiniHeatmap({ rows }: { rows: ReturnType<typeof personaRows> }) {
  return (
    <div className="mini-heat" role="img" aria-label="Sample class misconception map built from virtual students">
      <div className="mh-row head">
        <span />
        {FAMILIES.map((f) => <span key={f.id} title={f.name}>{f.name.split(' ')[0].replace("'s", '').slice(0, 7)}</span>)}
      </div>
      {rows.map(({ p, s }, ri) => (
        <div key={p.id} className="mh-row">
          <span className="mh-name" title={p.name}>{p.name}</span>
          {FAMILY_IDS.map((f, ci) => {
            const st = s.families[f]
            return (
              <motion.span
                key={f}
                className={`mh-cell ${st ?? 'none'}`}
                title={st ? STATUS_LABEL[st] : 'Not answered'}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.025 * (ri * 6 + ci), duration: 0.25 }}
              >
                {st ? SHORT[st] : '–'}
              </motion.span>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/* ---------------- Page ---------------- */

export default function Landing() {
  const rows = personaRows()
  const matched = rows.filter((r) => r.ok).length
  const deterministic = rows.filter((r) => r.ok !== null).length
  const aiPct = AI_EVAL ? Math.round((1000 * AI_EVAL.correct) / AI_EVAL.scored) / 10 : null

  return (
    <main>
      {/* 1. Hero */}
      <section className="hero on-dark hero-v2">
        <Decor variant="hero" />
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <motion.div className="eyebrow" {...fadeUp(0)}>Probability · misconception check</motion.div>
            <motion.h1 {...fadeUp(0.08)}>Same answer.<br />Different understanding.</motion.h1>
            <motion.p className="sub" {...fadeUp(0.16)}>Thinkprint finds the idea behind every answer.</motion.p>
            <motion.div className="ctas" {...fadeUp(0.24)}>
              <button className="btn btn-white" onClick={() => go('/check')}>Start the 4-minute check</button>
              <button className="btn btn-glass" onClick={() => goSection('try')}>Try one question</button>
            </motion.div>
          </div>
          <div className="hero-visual">
            <HeroBoard />
          </div>
        </div>
      </section>

      {/* 2. Try it */}
      <section className="section try-sec" id="try">
        <div className="wrap try-grid">
          <Reveal>
            <span className="eyebrow">Try it</span>
            <h2 className="h2">One question.<br />Three layers.</h2>
            <ul className="ticks">
              <li><b>Answer</b> what you think</li>
              <li><b>Why</b> the idea behind it</li>
              <li><b>How sure</b> belief or guess</li>
            </ul>
          </Reveal>
          <Reveal delay={0.08}><TryCard /></Reveal>
        </div>
      </section>

      {/* 3. How it works */}
      <section className="section alt" id="how">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">How it works</span>
            <h2 className="h2">Flip the switches. Watch the diagnosis.</h2>
          </Reveal>
          <Reveal delay={0.06}><RuleExplorer /></Reveal>
          <p className="small muted" style={{ marginTop: 16 }}>Fixed, tested rules decide the diagnosis. AI only reads optional free text, and never overrides it.</p>
        </div>
      </section>

      {/* 4. Six misconceptions */}
      <section className="section" id="misconceptions">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">What it detects</span>
            <h2 className="h2">6 classic misconceptions</h2>
          </Reveal>
          <div className="flip-grid">
            {FAMILY_IDS.map((id, i) => <MisconceptionCard key={id} id={id} i={i} />)}
          </div>
        </div>
      </section>

      {/* 5. Explore teaser */}
      <section className="section dark on-dark explore-sec" id="explore">
        <Decor variant="band" />
        <div className="wrap explore-teaser">
          <Reveal>
            <span className="eyebrow">Then: fix it</span>
            <h2 className="h2" style={{ color: '#fff' }}>Don't trust us.<br />Flip 10,000 coins.</h2>
            <ul className="ticks light">
              <li>6 simulations, one per idea</li>
              <li>AI tutor for follow-up questions</li>
              <li>A fresh re-check question after each</li>
            </ul>
            <button className="btn btn-white" style={{ marginTop: 20 }} onClick={() => go('/explore')}>See all simulations</button>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="sim panel">
              <CoinStreaks />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. Method */}
      <section className="section" id="method">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">Method & evaluation</span>
            <h2 className="h2">Measured, not assumed</h2>
          </Reveal>
          <div className="bignums">
            <Reveal><div className="bignum"><b><CountUp to={TEST_COUNT} /></b><span>automated tests pass</span></div></Reveal>
            <Reveal delay={0.05}><div className="bignum"><b>{matched}/{deterministic}</b><span>virtual students diagnosed exactly as designed</span></div></Reveal>
            <Reveal delay={0.1}><div className="bignum"><b>{aiPct ? `${aiPct}%` : '–'}</b><span>AI label accuracy{AI_EVAL ? ` (${AI_EVAL.correct}/${AI_EVAL.scored})` : ''}</span></div></Reveal>
            <Reveal delay={0.15}><div className="bignum"><b>{Object.keys(SOURCES).length}</b><span>verified research sources</span></div></Reveal>
          </div>
          <p className="small muted" style={{ marginTop: 16 }}>
            How we measured each number, and the limits, are in the <button className="linkish" onClick={() => goSection('faq')}>FAQ below</button>.
          </p>
        </div>
      </section>

      {/* 7. Teachers & pricing */}
      <section className="section alt" id="teachers">
        <div className="wrap teach-grid">
          <Reveal>
            <span className="eyebrow">For teachers</span>
            <h2 className="h2">The whole class in one map</h2>
            <ul className="ticks">
              <li>Students share a code, no accounts</li>
              <li>Most common misconception, flagged</li>
              <li>Computed in the browser, nothing uploaded</li>
            </ul>
            <button className="btn btn-primary" style={{ marginTop: 18 }} onClick={() => go('/teacher')}>Open the class view</button>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="panel"><MiniHeatmap rows={rows} /><p className="tiny muted" style={{ marginTop: 10 }}>Sample: virtual students, not real data.</p></div>
          </Reveal>
        </div>
        <div className="wrap">
          <div className="pricing">
            {[
              { name: 'Students', price: 'Free', per: '', note: 'Forever. Check, gap map, simulations.', hi: false },
              { name: 'Teacher Pro', price: '~$3', per: '/month', note: 'Many classes, reports, custom banks, Classroom export. One class free.', hi: true },
              { name: 'Schools & platforms', price: 'Annual', per: '', note: 'School licence, or a per-student API for tutoring platforms.', hi: false },
            ].map((p, i) => (
              <Reveal key={p.name} delay={i * 0.06}>
                <div className={`price-card${p.hi ? ' hi' : ''}`}>
                  <span className="pc-name">{p.name}</span>
                  <span className="pc-price">{p.price}{p.per && <small>{p.per}</small>}</span>
                  <span className="pc-note">{p.note}</span>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="tiny muted" style={{ marginTop: 12 }}>Prices are early hypotheses to test, not a live offer.</p>
        </div>
      </section>

      {/* 8. Roadmap */}
      <section className="section" id="roadmap">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">Go-to-market</span>
            <h2 className="h2">From one classroom to many topics</h2>
          </Reveal>
          <div className="road">
            {[
              ['Months 1–3', 'Community', 'Free for maths teacher groups and campuses'],
              ['Months 3–6', 'Teachers', 'Pre/post case studies, Teacher Pro opens'],
              ['Months 6–12', 'Institutions', 'School pilots and one tutoring platform'],
              ['Next', 'More topics', 'Forces, fractions, algebra, exam prep'],
            ].map(([when, t, d], i) => (
              <Reveal key={t} delay={i * 0.06}>
                <div className="road-step">
                  <span className="road-dot" />
                  <span className="road-when">{when}</span>
                  <b>{t}</b>
                  <span className="small muted">{d}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. CTA */}
      <section className="section dark on-dark cta-v2">
        <Decor variant="cta" />
        <div className="wrap cta-grid">
          <Reveal>
            <span className="eyebrow">Your turn</span>
            <h2 className="cta-title">Find out what you <em>really</em> believe about chance.</h2>
            <div className="cta-steps">
              <span><b>1</b>Answer 12 questions</span>
              <span><b>2</b>Say why, and how sure</span>
              <span><b>3</b>Get your Thinkprint</span>
            </div>
            <div className="ctas">
              <button className="btn btn-white btn-lg" onClick={() => go('/check')}>Start the check →</button>
              <button className="btn btn-glass btn-lg" onClick={() => go('/teacher')}>I'm a teacher</button>
            </div>
            <p className="cta-meta">About 4 minutes · No account · Free for students</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="cta-visual">
              <img className="cv-obj cv-a" src="/img/gamblers.webp" alt="" loading="lazy" />
              <img className="cv-obj cv-b" src="/img/equiprobability.webp" alt="" loading="lazy" />
              <img className="cv-obj cv-c" src="/img/representativeness.webp" alt="" loading="lazy" />
              <div className="cv-card">
                <span className="cv-tag">Example Thinkprint</span>
                <div className="cv-scores">
                  <div><span>A quiz says</span><b>9<small>/12</small></b></div>
                  <div className="hi"><span>Thinkprint says</span><b>7<small>/12</small></b></div>
                </div>
                <div className="cv-map">
                  {(['misconception', 'understands', 'understands', 'fragile', 'misconception', 'understands'] as Status[]).map((st, k) => (
                    <span key={k} className={`cv-dot ${st}`} title={`${FAMILIES[k].name}: ${STATUS_LABEL[st]}`}>
                      <i />{['Gambler’s', 'Patterns', 'Equal odds', 'Small samples', 'Base rates', 'Conjunction'][k]}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 10. FAQ */}
      <section className="section faq-sec" id="faq">
        <div className="wrap faq-grid">
          <Reveal>
            <span className="eyebrow">FAQ</span>
            <h2 className="h2">Questions judges and teachers ask</h2>
            <p className="muted">Short answers, with the evidence behind them.</p>
          </Reveal>
          <div className="accs">
            <Accordion title="Why ask for a reason and a confidence level?">
              <p className="small muted">Three-tier diagnostic tests come from science-education research (Treagust, 1988; Peşman & Eryılmaz, 2010). A confident wrong idea signals a misconception; an unsure one signals a gap (Hasan, Bagayoko & Kelley, 1999). 18 original questions; every reason maps to the correct idea or one misconception, each with a source.</p>
            </Accordion>
            <Accordion title={`How do you know the diagnosis is right? (${matched}/${deterministic} virtual students match)`}>
              <p className="small muted" style={{ marginBottom: 10 }}>{TEST_COUNT} automated tests cover every rule. The table below is computed live in your browser by the same classifier the check uses.</p>
              <PersonaTable rows={rows} />
              <p className="small muted" style={{ marginTop: 10 }}>We also ran 2,800 noisy copies of these students that misclick on purpose. At 5% noise per click no real misconception was missed, 9.3% of other families got a false flag, and the re-check question in Explore cleared all but 0.5%. Still simulated, not real students.</p>
            </Accordion>
            <Accordion title={AI_EVAL ? `How accurate is the AI? (${AI_EVAL.correct}/${AI_EVAL.scored} labels right)` : 'How accurate is the AI?'}>
              {AI_EVAL ? (
                <ul className="small muted acc-list">
                  <li>{AI_EVAL.total} student-style explanations written by us (typos, some Indonesian), {AI_EVAL.total - 36} of them held out while we revised the prompt, run against the live AI on {new Date(AI_EVAL.runAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}.{AI_EVAL.total > AI_EVAL.scored ? ` ${AI_EVAL.total - AI_EVAL.scored} unscored because the AI was resting.` : ''}</li>
                  <li>Right misconception named in {AI_EVAL.misconHit}/{AI_EVAL.misconTotal} misconception cases.</li>
                  <li>Two prompt revisions, all runs kept in docs/AI-EVAL.md: 82.9% on the first run, then the remaining weak spot is small numbers, where 3 correct “small groups swing more” answers were still read as the misconception.</li>
                  <li>So the AI only suggests. It changes nothing unless the student confirms it.</li>
                </ul>
              ) : (
                <p className="small muted">Evaluation pending.</p>
              )}
            </Accordion>
            <Accordion title="Is it free? Is my data stored?">
              <ul className="small muted acc-list">
                <li>Free for students, no account. Answers stay in your browser.</li>
                <li>Optional explanations go to the AI to get feedback and are not stored on our server.</li>
                <li>Result codes hold only answers, no name.</li>
              </ul>
            </Accordion>
            <Accordion title="What are the limits?">
              <ul className="small muted acc-list">
                <li>Not yet tested with real students.</li>
                <li>18 questions, one topic (probability). Two per misconception is enough to flag, not to grade.</li>
                <li>The AI test set was written by the team. The free AI tier allows about 100 requests a day; after that the AI rests and the diagnosis keeps working.</li>
                <li>Next: classroom pilot with a pre/post re-check, teacher interviews, item analysis.</li>
              </ul>
            </Accordion>
            <Accordion title={`Where does the research come from? (${Object.keys(SOURCES).length} sources)`}>
              <ol className="small muted acc-list">
                {Object.entries(SOURCES).map(([k, v]) => <li key={k}>{v}</li>)}
              </ol>
            </Accordion>
          </div>
        </div>
      </section>
    </main>
  )
}
