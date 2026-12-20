import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { LogoMark, Mascot, Reveal, StatusBadge, STATUS_HINT } from '../components/ui'
import { ThreeTier } from '../components/ThreeTier'
import { CHECK_ITEMS, FAMILIES, itemById, SOURCES } from '../lib/bank'
import { classifyItem, FAMILY_IDS, summarize } from '../lib/classify'
import { makePersonas } from '../lib/personas'
import { go, goSection } from '../lib/router'
import { setState } from '../lib/store'
import type { ItemResult, Status } from '../lib/types'

const evalFiles = import.meta.glob('../content/ai-eval-result.json', { eager: true }) as Record<string, { default: { total: number; scored: number; correct: number; misconHit: number; misconTotal: number; runAt: string } }>
const AI_EVAL = Object.values(evalFiles)[0]?.default ?? null

const HERO_ITEM = itemById('gf1')

const fadeUp = (d: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay: d, ease: [0.2, 0.8, 0.2, 1] as const },
})

function heroMessage(r: ItemResult) {
  if (r.status === 'understands') return 'You understand this one: right answer, right reason, and you knew it.'
  if (r.status === 'fragile') return 'Right answer and reason, but you were guessing. Thinkprint marks that as fragile, not mastered.'
  if (r.rightAnswerWrongReason) return 'Right answer, but the reason is a classic misconception. A normal quiz would have marked you correct.'
  if (r.status === 'misconception') return "Interesting — a lot of people think this way. That's the gambler's fallacy. Let's test it."
  return "You haven't met this idea yet, and you were honest about it. That's very different from a confident misconception."
}

function HeroTry() {
  const [result, setResult] = useState<ItemResult | null>(null)
  return (
    <motion.div className="app-card" id="try" {...fadeUp(0.2)}>
      <div className="app-top">
        <div className="logo"><LogoMark /> Thinkprint</div>
        <div className="tabs"><span className="on">Check</span><span>Gap map</span><span>Explore</span></div>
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
          <motion.div key="r" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }} style={{ paddingTop: 16 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Mascot mood={result.status === 'understands' ? 'happy' : 'curious'} size={52} />
              <StatusBadge status={result.status} large />
            </div>
            <p style={{ fontWeight: 700, fontSize: 17, marginTop: 14 }}>{heroMessage(result)}</p>
            <p className="small muted" style={{ marginTop: 8 }}>{HERO_ITEM.explain}</p>
            <div className="mini-row" style={{ marginTop: 12 }}>
              <span>A normal quiz says</span>
              <b>{result.answerCorrect ? '✓ Correct' : '✗ Incorrect'}</b>
            </div>
            <div className="mini-row">
              <span>Thinkprint says</span>
              <StatusBadge status={result.status} />
            </div>
            <button className="btn btn-primary btn-block go" onClick={() => go('/check')}>Run the full check (12 questions, ~4 min)</button>
            <button className="btn btn-ghost btn-block" style={{ marginTop: 8 }} onClick={() => setResult(null)}>Try this question again</button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function PersonaTable() {
  const personas = makePersonas(CHECK_ITEMS.length)
  let matched = 0
  const det = personas.filter((p) => p.deterministic).length
  const rows = personas.map((p) => {
    const s = summarize(CHECK_ITEMS, Object.fromEntries(CHECK_ITEMS.map((it, i) => [it.id, p.respond(it, i)])))
    const ok = p.expected ? FAMILY_IDS.every((f) => s.families[f] === p.expected!.families[f]) && s.rightAnswers === p.expected.rightAnswers && s.realUnderstanding === p.expected.realUnderstanding : null
    if (ok) matched++
    return { p, s, ok }
  })
  return (
    <>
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
                <td>{ok === null ? <span className="tiny muted">random, sanity check only</span> : ok ? <span className="badge understands">Match</span> : <span className="badge misconception">Mismatch</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small" style={{ marginTop: 10 }}><b>{matched}/{det}</b> deterministic virtual students get exactly the diagnosis we expected. This table is computed live in your browser by the same classifier the check uses.</p>
    </>
  )
}

export default function Landing() {
  const quizVsReal: { label: string; quiz: boolean; status: Status }[] = [
    { label: '"50%, because each flip is independent" · Very sure', quiz: true, status: 'understands' },
    { label: '"50%, because each flip is independent" · Guessing', quiz: true, status: 'fragile' },
    { label: '"50%, because heads is on a streak" · Very sure', quiz: true, status: 'misconception' },
    { label: '"More than 50%, because tails is due" · Very sure', quiz: false, status: 'misconception' },
    { label: '"Less than 50%" · Guessing', quiz: false, status: 'unknown' },
  ]
  return (
    <main>
      <section className="hero on-dark">
        <div className="hero-glow" />
        <div className="wrap hero-grid">
          <div>
            <motion.div className="eyebrow" {...fadeUp(0)}>01 / Diagnose</motion.div>
            <motion.h1 {...fadeUp(0.08)}>Find what students believe, not just what they answer</motion.h1>
            <motion.p className="sub" {...fadeUp(0.16)}>
              Answer, explain why, rate your confidence. Thinkprint finds the misconception behind an answer, even when the answer is right.
            </motion.p>
            <motion.div className="ctas" {...fadeUp(0.24)}>
              <button className="btn btn-white" onClick={() => go('/check')}>Start the check</button>
              <button className="btn btn-glass" onClick={() => goSection('how')}>How it works</button>
            </motion.div>
            <motion.div className="glass-row" {...fadeUp(0.32)}>
              <div className="glass"><div className="ic">?</div><b>3-tier questions</b><span>Answer, reason, confidence</span></div>
              <div className="glass"><div className="ic">◎</div><b>Gap map</b><span>Misconception vs. not yet known</span></div>
            </motion.div>
          </div>
          <HeroTry />
        </div>
      </section>

      <section className="section" id="how">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">How it works</span>
            <h2 className="h2">Three layers per question</h2>
            <p className="lead">A right answer can hide a wrong idea. A wrong answer can come from a confident belief or from honest uncertainty. Three layers tell them apart.</p>
          </Reveal>
          <div className="grid-3" style={{ marginTop: 32 }}>
            {[
              ['01', 'Answer', 'Pick an answer, like any quiz.'],
              ['02', 'Explain why', 'Pick the reason closest to yours. Each reason maps to the correct idea or one known misconception. Optionally write it in your own words and AI reads it.'],
              ['03', 'Rate your confidence', 'Guessing, fairly sure, or very sure. A confident wrong idea needs different teaching than a gap.'],
            ].map(([n, t, d], i) => (
              <Reveal key={n} delay={i * 0.08}>
                <div className="card hover" style={{ height: '100%' }}>
                  <div className="icon-dot">{n}</div>
                  <h3>{t}</h3>
                  <p className="muted small">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <div className="card" style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
              <b>Four outcomes:</b>
              {(['understands', 'fragile', 'misconception', 'unknown'] as const).map((s) => (
                <div key={s} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <StatusBadge status={s} />
                  <span className="small muted" style={{ maxWidth: 200 }}>{STATUS_HINT[s]}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section alt" id="compare">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">Right answers ≠ understanding</span>
            <h2 className="h2">Same coin question, five students</h2>
            <p className="lead">A normal quiz sees three right answers. Thinkprint sees one student who truly understands.</p>
          </Reveal>
          <div className="compare" style={{ marginTop: 28 }}>
            <Reveal>
              <div className="card">
                <span className="pill-label" style={{ background: '#5B6B8C' }}>Normal quiz</span>
                <div style={{ marginTop: 12 }}>
                  {quizVsReal.map((r) => (
                    <div className="mini-row" key={r.label}>
                      <span className="small">{r.label}</span>
                      <b style={{ color: r.quiz ? '#047857' : '#BE123C' }}>{r.quiz ? '✓ Correct' : '✗ Wrong'}</b>
                    </div>
                  ))}
                </div>
                <p style={{ marginTop: 12, fontWeight: 800, fontSize: 20 }}>Score: 3/5</p>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="card">
                <span className="pill-label">Thinkprint</span>
                <div style={{ marginTop: 12 }}>
                  {quizVsReal.map((r) => (
                    <div className="mini-row" key={r.label}>
                      <span className="small">{r.label}</span>
                      <StatusBadge status={r.status} />
                    </div>
                  ))}
                </div>
                <p style={{ marginTop: 12, fontWeight: 800, fontSize: 20 }}>Real understanding: 1/5</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section" id="misconceptions">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">The 6 misconceptions</span>
            <h2 className="h2">Each one comes with a simulation that tests it</h2>
            <p className="lead">These ideas are common in teenagers and adults alike, and some get stronger with age (Fischbein & Schnarch, 1997).</p>
          </Reveal>
          <div className="grid-3" style={{ marginTop: 28 }}>
            {FAMILIES.map((f, i) => (
              <Reveal key={f.id} delay={(i % 3) * 0.06}>
                <button className="card hover" style={{ textAlign: 'left', width: '100%', height: '100%' }} onClick={() => go(`/explore/${f.id}`)}>
                  <span className="step-n">0{i + 1}</span>
                  <h3>{f.name}</h3>
                  <p className="small" style={{ fontWeight: 700 }}>“{f.short}”</p>
                  <p className="small muted" style={{ marginTop: 6 }}>{f.idea}</p>
                  <span className="small" style={{ color: 'var(--accent)', fontWeight: 700, display: 'inline-block', marginTop: 10 }}>Open the simulation →</span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt" id="method">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">Method & evaluation</span>
            <h2 className="h2">How we know the diagnosis does what it says</h2>
            <p className="lead">Three-tier diagnostic tests come from science-education research (Treagust, 1988; Peşman & Eryılmaz, 2010). A confident wrong answer signals a misconception; an unsure one signals a gap (Hasan, Bagayoko & Kelley, 1999). The diagnosis uses fixed rules, no AI, so it is predictable and tested.</p>
          </Reveal>
          <div className="grid-2" style={{ marginTop: 28 }}>
            <Reveal>
              <div className="card" style={{ height: '100%' }}>
                <span className="eyebrow">1 · Content validity</span>
                <h3>Every option is mapped</h3>
                <p className="small muted">18 original questions (6 misconceptions × 2 check items + 1 re-check). Every reason maps to the correct idea or to one misconception, with a research source for each. Questions are written from scratch; classic studies only inspired the structure.</p>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="card" style={{ height: '100%' }}>
                <span className="eyebrow">3 · AI accuracy</span>
                <h3>Measured, not assumed</h3>
                {AI_EVAL ? (
                  <p className="small muted">
                    On {AI_EVAL.scored} labelled explanations (written by us in student style, with typos and some Indonesian), the AI reader chose the right label for <b style={{ color: 'var(--ink)' }}>{AI_EVAL.correct}/{AI_EVAL.scored} ({((100 * AI_EVAL.correct) / AI_EVAL.scored).toFixed(0)}%)</b>, and named the right misconception in {AI_EVAL.misconHit}/{AI_EVAL.misconTotal} misconception cases. That's why the AI only adds a signal and never changes the diagnosis unless the student confirms it.
                  </p>
                ) : (
                  <p className="small muted">The AI reader is evaluated on 36 labelled explanations with <code>scripts/eval-ai.ts</code>. Results are published here after the run. Until then, the AI only adds a signal and never changes the diagnosis.</p>
                )}
              </div>
            </Reveal>
          </div>
          <Reveal>
            <div className="card" style={{ marginTop: 20 }}>
              <span className="eyebrow">2 · Virtual students</span>
              <h3>Expected diagnosis vs. what the classifier says</h3>
              <PersonaTable />
            </div>
          </Reveal>
          <div className="grid-2" style={{ marginTop: 20 }}>
            <Reveal>
              <div className="card" style={{ height: '100%' }}>
                <span className="eyebrow">Honest limitations</span>
                <ul className="small muted" style={{ paddingLeft: 18, marginTop: 8, display: 'grid', gap: 6 }}>
                  <li>Not yet tested with real students. Evidence so far: literature mapping and virtual students.</li>
                  <li>Small bank: 18 questions on one topic (probability).</li>
                  <li>The AI test set was written by the team, not by real students.</li>
                  <li>Two items per misconception is enough to flag, not to grade.</li>
                  <li>The free AI tier allows about 100 requests per day; when it runs out, the AI rests and the diagnosis keeps working.</li>
                </ul>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="card" style={{ height: '100%' }}>
                <span className="eyebrow">Next evaluation</span>
                <ul className="small muted" style={{ paddingLeft: 18, marginTop: 8, display: 'grid', gap: 6 }}>
                  <li>Classroom pilot with pre/post: does the re-check after Explore improve?</li>
                  <li>Teacher interviews: does the class map change what they teach next?</li>
                  <li>Item analysis (difficulty, distractor use) once real data exists.</li>
                  <li>Metrics we'll track: misconception correction rate, the gap between right answers and real understanding, completion rate.</li>
                </ul>
              </div>
            </Reveal>
          </div>
          <Reveal>
            <details className="card" id="sources" style={{ marginTop: 20 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 800 }}>Research sources ({Object.keys(SOURCES).length})</summary>
              <ol className="small muted" style={{ marginTop: 12, display: 'grid', gap: 6 }}>
                {Object.entries(SOURCES).map(([k, v]) => <li key={k}>{v}</li>)}
              </ol>
            </details>
          </Reveal>
        </div>
      </section>

      <section className="section" id="teachers">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">For teachers and schools</span>
            <h2 className="h2">Free for students. Paid tools save teachers time.</h2>
            <p className="lead">Prices below are early hypotheses we plan to test, not a live offer.</p>
          </Reveal>
          <div className="grid-3" style={{ marginTop: 28 }}>
            <Reveal>
              <div className="card" style={{ height: '100%' }}>
                <span className="pill-label">Students</span>
                <p className="price" style={{ marginTop: 12 }}>Free</p>
                <p className="small muted">Forever. No account for the check and Explore. The core diagnosis never needs AI.</p>
              </div>
            </Reveal>
            <Reveal delay={0.06}>
              <div className="card" style={{ height: '100%' }}>
                <span className="pill-label">Teacher Pro</span>
                <p className="price" style={{ marginTop: 12 }}>~$3<span className="small muted">/teacher/month</span></p>
                <p className="small muted">Free for one class. Pro (about Rp 29,000): many classes, per-student reports, custom question banks, export to Google Classroom.</p>
                <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={() => go('/teacher')}>Try the class view</button>
              </div>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="card" style={{ height: '100%' }}>
                <span className="pill-label">Schools & platforms</span>
                <p className="price" style={{ marginTop: 12 }}>Annual</p>
                <p className="small muted">School licence (around Rp 2–5 million a year) with cross-class dashboards and teacher training. Tutoring platforms and publishers can license the three-tier engine and misconception bank by API, per active student.</p>
              </div>
            </Reveal>
          </div>
          <Reveal>
            <p className="small muted" style={{ marginTop: 16, maxWidth: 820 }}>
              Why pay? Teachers save the hours spent working out why students got things wrong; tutoring platforms get diagnosis instead of just scores. AI costs stay low: Groq's free tier covers the early stage, and at scale teacher and school plans pay for inference.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section alt" id="roadmap">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">Go-to-market</span>
            <h2 className="h2">From one classroom to many topics</h2>
          </Reveal>
          <div className="timeline" style={{ marginTop: 28 }}>
            {[
              ['Months 1–3', 'Community', 'Share free with maths teacher groups (MGMP), statistics lecturers and students, starting at our own campus. Short videos: "Sure it\'s 50%? Try this."'],
              ['Months 3–6', 'Teachers', 'Free one-class teacher mode, collect pre/post case studies, open Teacher Pro.'],
              ['Months 6–12', 'Institutions', 'Paid pilots with schools and one tutoring platform; apply for edtech grants and competitions.'],
            ].map(([when, t, d], i) => (
              <Reveal key={t} delay={i * 0.06}>
                <div className="card" style={{ height: '100%' }}>
                  <span className="step-n">{when}</span>
                  <h3>{t}</h3>
                  <p className="small muted">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <p className="small muted" style={{ marginTop: 16 }}>
              Next topics: forces and motion, fractions, basic algebra, then UTBK/SAT preparation. Metrics: completed checks, misconception correction rate, weekly active teachers, conversion to Pro.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section dark on-dark">
        <div className="wrap" style={{ textAlign: 'center' }}>
          <Mascot size={72} />
          <h2 className="h2" style={{ color: '#fff' }}>Build beyond the right answer</h2>
          <p className="lead" style={{ margin: '0 auto 24px' }}>12 questions, about 4 minutes, no account.</p>
          <div className="ctas" style={{ justifyContent: 'center' }}>
            <button className="btn btn-white" onClick={() => go('/check')}>Start the check</button>
            <button className="btn btn-glass" onClick={() => go('/teacher')}>I'm a teacher</button>
          </div>
        </div>
      </section>
    </main>
  )
}
