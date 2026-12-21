# Thinkprint — Devpost write-up (draft for Sanny to paste)

**Tagline:** Same answer. Different understanding. Thinkprint finds the idea behind every answer.

**Track:** App/Software (with an ML/AI Workflow component) · **Theme:** Understand and Diagnose

**Live demo:** https://thinkprint-five.vercel.app · **Code:** https://github.com/SannyDermawan/Thinkprint (MIT)

---

## The problem (why this matters)

A normal quiz asks one question: right or wrong? That hides two things teachers need to know.

1. **A right answer can come from a wrong idea.** Ask "A fair coin lands heads 5 times in a row. What is the chance the next flip is tails?" Three students answer "50%". One knows each flip is independent. One guessed. One believes "heads is on a streak" but still landed on 50%. The quiz gives all three full marks.
2. **A wrong answer can mean two very different things.** A student who confidently believes "tails is due" holds a misconception that needs to be challenged. A student who honestly says "I'm guessing" simply hasn't met the idea yet. They need different teaching, yet a quiz scores them the same.

Probability is a sharp example. The gambler's fallacy, representativeness, equiprobability bias, the law of small numbers, base-rate neglect and the conjunction fallacy are well documented in research (Tversky & Kahneman, 1974, 1983; Fischbein & Schnarch, 1997), and some of them get *stronger* with age. They follow students into statistics courses, medicine, finance and everyday decisions. This is the gap ConstructEd describes: grades stay high while real understanding is missing. We wanted to build beyond the right answer.

## What's original

- **Three layers on every question.** Answer, then *why* (each reason option maps to the correct idea or one specific misconception), then *how sure*. This is the three-tier diagnostic test from science-education research (Treagust, 1988; Peşman & Eryılmaz, 2010), with confidence used as in the Certainty of Response Index (Hasan, Bagayoko & Kelley, 1999). We haven't seen it brought to probability as a fast, free, game-like web app.
- **Two scores side by side.** "A normal quiz says 9/12. Thinkprint says 7/12." The gap between right answers and real understanding is the headline result, so students and teachers see immediately what a quiz misses.
- **Four outcomes instead of two:** Understands, Fragile (right but guessing), Misconception (a confident wrong idea, *including* right answers given for a wrong reason) and Not yet known (an honest gap).
- **Diagnose, then fix.** Each misconception has its own interactive simulation that tests the belief (flip 10,000 coins and look only after 5 heads; light up the 36 dice pairs; count 1,000 people in an icon array), an AI tutor for follow-up questions, and a fresh re-check question that shows before → after.
- **AI where it helps, rules where it matters.** The diagnosis is deterministic and tested. AI reads the student's optional free-text explanation and suggests which idea it hears, but that only counts if the student confirms it.

## How it works (the solution)

1. **Check (12 questions, about 4 minutes, no account).** Six misconception families, two items each. Every item is original; classic studies only inspired the structure. Every reason option is mapped to a source.
2. **Classifier.** A fixed rule table turns (answer correct?, reason correct?, confidence) into one of four statuses per question, and the worst status per family wins (misconception > not yet known > fragile > understands). It runs entirely in the browser.
3. **AI reader (optional).** If a student explains in their own words, a Vercel serverless function sends it to Groq (`openai/gpt-oss-20b`, strict JSON schema, falls back to `gpt-oss-120b`, 8-second deadline). The answer must quote evidence that actually appears in the student's text, or it's discarded. If the AI is rate-limited or down, the app says "AI feedback is resting — your diagnosis still works" and nothing breaks.
4. **Result dashboard.** Quiz score vs real understanding, a gap map of the six families, a filterable question-by-question table, the right-answers-with-wrong-reasons list, a recommended next simulation and attempt history.
5. **Explore.** Six simulations, an AI tutor limited to the topic, and a re-check question per family. Pip, a small hand-drawn SVG guide, explains the result in one sentence and cheers when a re-check turns a misconception into understanding.
6. **Class view for teachers.** Students share a short result code (`TP1-…`, answers only, no name or personal data). The teacher pastes codes and gets KPIs, a per-family chart, a heatmap, the most common misconception flagged, and a CSV export. Everything is computed in the teacher's browser; nothing is uploaded.

**Stack:** React 19 + TypeScript + Vite, framer-motion, plain CSS design system; Vercel static hosting + two serverless functions; Groq free tier. No database, no accounts, no paid services. The 3D illustrations were modelled and rendered procedurally in Blender (Cycles) from a script in the repo.

## Evaluation and plan

We measured what we could before a classroom pilot, and we report it as it came out.

- **Classifier correctness — 74/74 automated tests pass.** They cover all 12 combinations of the rule table, family priority, the result-code round trip, bank integrity, and the API fallback paths (no key, rate limit → second model, server errors, timeout, invalid JSON, our own 20-requests-per-10-minutes limit, key never echoed).
- **Virtual students — 7/7 deterministic personas get exactly the diagnosis we designed** (e.g. "Gambler's-fallacy believer", "Lucky guesser", "Right answers, wrong reasons"). The table is recomputed live on the landing page by the same code the check uses.
- **Noisy virtual students — the diagnosis survives messy clicking.** We copied each designed student 100 times per noise level and let every click (answer, reason, confidence) go astray at random, 2,800 seeded students in all. A real misconception was almost never lost (0% missed at 5% noise per click, 1.7% at 20%). False alarms do grow with noise (9.3% of other families flagged at 5%), because with two questions per family one slipped reason is enough. The fresh re-check question in Explore clears almost all of them: 0.5% are left at 5% noise, while 96.6% of real misconceptions are confirmed. These are simulated students too, so they test robustness, not real behaviour. Details: `docs/NOISY-STUDENTS.md`.
- **AI reader accuracy — 63/66 labels correct (95.5%)** on 66 student-style explanations (with typos and some Indonesian), run against the live deployment on 21 Dec 2026. The first run on 20 Dec scored 29/35 (82.9%), with systematic errors: all three conjunction-fallacy cases were read as representativeness, and small-samples reasoning was read as equiprobability. We revised the prompt twice and kept every run. Revision 1 told the model which misconception each question was written to test and how to tell neighbouring families apart; it fixed both errors but started labelling some correct explanations as the misconception, which is the worse mistake. Revision 2 checks for the correct idea first. It now names the right misconception in 33/33 misconception cases and scored 12/12 on a held-out set written before the revision. Three correct "small groups swing more" answers are still read as the small-numbers misconception. All cases were written by us, not by real students, and each number comes from one run, so we treat them as early signals. That's why the AI only suggests and never changes a diagnosis on its own. Every run and every miss: `docs/AI-EVAL.md`.

**Honest limits.** Not yet tested with real students. The AI test set was written by us. 18 questions on one topic; two items per misconception is enough to flag, not to grade. The free AI tier allows about 100 requests a day per model.

**Next evaluation.** A classroom pilot with a pre/post re-check after Explore, teacher interviews ("did the class map change what you teach next?"), item analysis once real data exists, and a fix for the AI's remaining weak spot (correct small-samples explanations read as the misconception), re-measured on fresh held-out cases and on real student writing once we have it.

## Business model

- **Students: free, forever.** The core diagnosis needs no AI and costs almost nothing to serve.
- **Teacher Pro (~$3 / about Rp 29,000 per month), first class free:** many classes, per-student reports, custom question banks, Google Classroom export.
- **Schools and platforms (annual):** a school licence with cross-class dashboards and training; tutoring platforms and publishers license the three-tier engine and misconception bank per active student.

Prices are hypotheses we will test, not a live offer. AI costs stay low because AI is optional: the free tier covers the early stage, and paid plans cover inference at scale.

## Go-to-market

1. **Months 1–3, community:** share free with maths teacher groups (MGMP), statistics lecturers and students, starting at our own campus; short "Sure it's 50%? Try this" videos.
2. **Months 3–6, teachers:** free one-class teacher mode, collect pre/post case studies, open Teacher Pro.
3. **Months 6–12, institutions:** paid school pilots and one tutoring-platform partner; edtech grants.
4. **Next topics:** forces and motion, fractions, basic algebra, then exam prep (UTBK/SAT).

## How we used AI

- **Building:** Thinkprint was built with Claude Code (Anthropic) as a coding agent, working from our own product spec. Sanny Dermawan set the direction, reviewed the work and made the product decisions.
- **In the product:** Groq's free tier (`openai/gpt-oss-20b`, fallback `openai/gpt-oss-120b`) reads optional free-text explanations and powers the topic-limited tutor. The core diagnosis uses no AI.

## Credits and inspiration

- **Chomp** (Colosseum Renaissance hackathon) inspired the pattern of not stopping at the answer and asking for a second layer.
- **Three-tier diagnostic test research** is the method: Treagust (1988); Peşman & Eryılmaz (2010); Hasan, Bagayoko & Kelley (1999).
- **Misconception research** behind the six families: Tversky & Kahneman (1972, 1974, 1982, 1983), Lecoutre (1992), Fischbein & Schnarch (1997), Gauvrit & Morsanyi (2014), Bar-Hillel (1980), Gigerenzer & Hoffrage (1995). Full references are on the site (Method → Research sources) and in the README.
- Fonts: Plus Jakarta Sans and JetBrains Mono (SIL Open Font License).

## Built with

react · typescript · vite · framer-motion · vercel · groq · blender · vitest
