<div align="center">
  <img src="docs/readme/icon.svg" alt="Thinkprint" width="84">
  <h1>Thinkprint</h1>
  <p><strong>Same answer. Different understanding.</strong></p>
  <p>A 4-minute probability check that asks for the answer, the reason and how sure you are. Fixed, tested rules turn those three layers into a map of what a student really believes, and six simulations with an AI tutor help fix each misconception.</p>
  <p>
    <a href="https://thinkprint-five.vercel.app"><strong>Live app</strong></a>
    &nbsp;|&nbsp;
    <a href="https://thinkprint-five.vercel.app/#/check"><strong>Take the check</strong></a>
    &nbsp;|&nbsp;
    <a href="#the-diagnosis-rules"><strong>Diagnosis rules</strong></a>
    &nbsp;|&nbsp;
    <a href="docs/AI-EVAL.md"><strong>AI evaluation</strong></a>
    &nbsp;|&nbsp;
    <a href="#try-it-in-two-minutes"><strong>Try it</strong></a>
    &nbsp;|&nbsp;
    <a href="docs/RESEARCH.md"><strong>Research notes</strong></a>
  </p>
  <p>
    <img alt="React 19" src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB">
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white">
    <img alt="Vite 8" src="https://img.shields.io/badge/Vite_8-646CFF?style=for-the-badge&logo=vite&logoColor=white">
    <img alt="Vitest 74 tests" src="https://img.shields.io/badge/Vitest_74_tests-6E9F18?style=for-the-badge&logo=vitest&logoColor=white">
    <img alt="Virtual students 7 of 7" src="https://img.shields.io/badge/Virtual_students-7%2F7-123EB2?style=for-the-badge">
    <img alt="AI label accuracy 95.5%" src="https://img.shields.io/badge/AI_labels-63%2F66-0375A1?style=for-the-badge">
    <img alt="Groq" src="https://img.shields.io/badge/AI-Groq_free_tier-1E1E1E?style=for-the-badge">
    <img alt="Vercel" src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white">
    <img alt="Blender" src="https://img.shields.io/badge/3D-Blender-E87D0D?style=for-the-badge&logo=blender&logoColor=white">
    <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge"></a>
  </p>
</div>

<img src="docs/readme/landing.jpg" alt="Thinkprint landing page: three students give the same 50% answer, a quiz marks all three correct, Thinkprint shows one understands, one is guessing and one holds a misconception" width="100%">

<img src="docs/readme/demo.gif" alt="Walkthrough in the real app: the landing hero in Thinkprint view, a student's gap map, the coin simulation after 1,000 flips, the Explore lab, and the class view for teachers" width="100%">

| Live on Vercel | Tested | Measured AI |
|---|---|---|
| [thinkprint-five.vercel.app](https://thinkprint-five.vercel.app): the check, the result dashboard, six simulations, the AI tutor and the class view. No login, no database | 74 Vitest tests: every row of the diagnosis table, item bank integrity, result codes, API fallbacks, 7 virtual students who each get exactly the diagnosis they were designed for, and 2,800 noisy copies of them that misclick on purpose | After two prompt revisions the AI reader labelled 63 of 66 explanations correctly (95.5%) in a live run, up from 29/35 (82.9%). Every run and every miss is in [docs/AI-EVAL.md](docs/AI-EVAL.md) |

| Deployment | |
|---|---|
| Live app | https://thinkprint-five.vercel.app |
| Hosting | Vercel: static front end plus two serverless functions, `/api/explain` and `/api/tutor` |
| AI model | Groq `openai/gpt-oss-20b` with a strict JSON schema, `openai/gpt-oss-120b` as backup |
| Questions | 18 original items (12 in the check, 6 re-checks), 2 per misconception plus 1 re-check each |
| Data stored | None on a server. Progress lives in the browser; student text sent to the AI is not stored |
| Repository | [SannyDermawan/Thinkprint](https://github.com/SannyDermawan/Thinkprint) |
| Built for | [ConstructEd 2026](https://constructed-2026.devpost.com/), App/Software track, theme Understand and Diagnose |

## The story

A multiple-choice quiz only sees the letter a student picked. Three students can all answer "50%" to the same coin question: one knows each flip is independent, one is guessing, and one thinks heads is on a streak. The quiz gives all three full marks.

Thinkprint asks two more things after each answer: **why**, and **how sure**. That is the three-tier format from science-education research on diagnostic tests (Treagust 1988; Peşman & Eryılmaz 2010). With those three layers, the same "correct" answer splits into Understands, Fragile and Misconception.

1. A student answers 12 short probability questions in about 4 minutes.
2. Each answer comes with a reason and a confidence level, plus an optional sentence in their own words.
3. Fixed rules turn every response into one of four statuses and build a gap map over six classic misconceptions.
4. The student opens the simulation for their weakest idea, asks the AI tutor about it, and answers a fresh re-check question.
5. A teacher pastes the students' result codes and sees the whole class on one map.

---

## The problem

- **Right answers hide wrong ideas.** A student who believes a coin "remembers" can still pick the right option, and the quiz marks it correct.
- **Guessing looks like knowing.** A lucky guess and real understanding get the same score.
- **Teachers see scores, not beliefs.** A class average says how many answers were right, not which idea to teach next.

## The solution

| Problem | How Thinkprint handles it |
|---|---|
| Right answer, wrong idea | Every option for "why" maps to the correct idea or to one named misconception, so a right answer with a misconception reason is flagged, not rewarded |
| Guessing looks like knowing | Confidence is the third layer: a right answer and reason given while guessing is marked Fragile |
| "Not yet known" is not a misconception | A wrong answer while guessing, or a wrong answer with the right reason, is marked Not yet known, never Misconception |
| Free text is hard to score | AI reads the optional explanation, names the idea and quotes the words that show it. The server checks the quote really appears in the student's text |
| AI can be wrong | The AI never changes the diagnosis on its own. Its label counts only if the student confirms "Yes, that's what I really think" |
| Knowing is not fixing | One simulation per misconception, a tutor limited to that idea, and a re-check question with a before and after status |
| Class-level view | Students share a short `TP1-…` code with no personal data. The class map is computed in the teacher's browser |

## How it works

1. **Try one question.** The landing page has a live three-tier question. Answer it and see how a quiz and Thinkprint judge the same response.
2. **Take the check.** 12 questions, 2 per misconception: answer, reason, then Guessing, Fairly sure or Very sure.
3. **Read your Thinkprint.** "A normal quiz says 9/12. Thinkprint says 7/12." The gap map gives each misconception a status, and right answers reached through a wrong reason are listed separately.
4. **Explore and re-check.** Open the recommended simulation, test the idea, ask the tutor, then answer a new question on the same idea.
5. **Share with a teacher.** Copy the result code. The teacher pastes codes into Class view and gets KPIs, a per-family chart, a heatmap and a CSV export.

```mermaid
flowchart LR
  Q[Answer] --> R[Reason]
  R --> C[Confidence]
  C --> K{Fixed rules}
  T[Optional own words] -. AI label, student confirms .-> K
  K --> S1[Understands]
  K --> S2[Fragile]
  K --> S3[Misconception]
  K --> S4[Not yet known]
  S3 --> E[Simulation + tutor]
  E --> RC[Re-check question]
```

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[React app] --> CL["classify.ts rules"]
    UI --> LS[(localStorage)]
    UI --> SIM[6 simulations]
  end
  UI -- POST text --> EX["/api/explain"]
  UI -- POST chat --> TU["/api/tutor"]
  EX --> G[(Groq free tier)]
  TU --> G
  TEA[Class view] -- TP1 codes --> UI
```

- **The diagnosis runs in the browser** with deterministic rules (`src/lib/classify.ts`). It needs no network and no AI.
- **Two serverless functions** are the only server code. They call Groq and return `{ ok: false, reason: "resting" }` on any failure, so the app keeps working when the AI is down or out of quota.
- **No accounts and no database.** Results stay in the browser. A result code packs 6 bits per question, so a teacher can rebuild the diagnosis without any personal data.
- **3D renders were made in Blender** from procedural scenes (`blender/render.py`) and exported to WebP.

## The diagnosis rules

Per question (`src/lib/classify.ts`, PRD table 6.2):

| Answer | Reason | Confidence | Status |
|---|---|---|---|
| right | right | fairly or very sure | Understands |
| right | right | guessing | Fragile |
| right | misconception X | any | Misconception X (right answer, wrong reason) |
| wrong | misconception X | fairly or very sure | Misconception X |
| wrong | any | guessing | Not yet known |
| wrong | right | any | Not yet known |

Per misconception, the statuses of its questions combine with priority Misconception > Not yet known > Fragile > Understands. "Real understanding" counts the questions marked Understands.

The six misconceptions: gambler's fallacy, representativeness, equiprobability bias, law of small numbers, base-rate neglect and conjunction fallacy.

## AI reader and tutor

| Guardrail | How it works |
|---|---|
| Structured output | `/api/explain` asks for a strict JSON schema: `label`, `evidence`, `confidence`, `feedback` |
| Allowed labels only | The label must be one of the six misconceptions, `correct` or `other` |
| Evidence must be real | The quoted evidence has to appear in the student's own text, otherwise the label becomes `other` |
| Student has the last word | The label is shown as a suggestion and changes the diagnosis only after the student confirms it |
| Tutor stays on topic | `/api/tutor` is limited to the open simulation's idea, about 120 words per answer, and at most 6 messages of history |
| Limits | 8-second budget, 20 requests per 10 minutes per IP (in memory, per instance), 300 characters per explanation, 400 per tutor message |
| Graceful failure | Any error or timeout shows "AI feedback is resting, your diagnosis still works" |
| Nothing kept | Student text is not stored. The API key lives only in Vercel's environment variables |

## Evaluation

| What | Result | How |
|---|---|---|
| Diagnosis rules | 13 rule cases + 7 combination cases pass | `tests/classify.test.ts` |
| Item bank | 19 integrity checks pass: every reason maps to a known idea, every family has its questions and re-check | `tests/classify.test.ts` |
| Virtual students | 7/7 deterministic personas get exactly the expected diagnosis, plus a seeded random clicker | `tests/personas.test.ts`, also computed live in the FAQ |
| Noisy virtual students | 2,800 seeded copies of the personas that misclick. At 5% noise per click: 0% of real misconceptions missed, 9.3% false misconception flags, 0.5% left after the re-check question. At 20% noise: 1.7% missed, 36.0% false flags, 6.8% after the re-check | `tests/noisy.test.ts`, [docs/NOISY-STUDENTS.md](docs/NOISY-STUDENTS.md) |
| API | 17 tests: validation, rate limit, fallbacks to "resting", server copy of the bank in sync | `tests/api.test.ts` |
| AI labels | 63/66 correct (95.5%) after two prompt revisions; 33/33 misconception cases named; 12/12 on a held-out set written before the last revision. First run was 29/35 (82.9%). Remaining misses: 3 correct "small groups swing more" answers read as the misconception | Live run against the deployment, [docs/AI-EVAL.md](docs/AI-EVAL.md) |

The AI's first misses were not random: all 3 conjunction cases came back as representativeness, which Tversky & Kahneman (1983) describe as the cause of the conjunction fallacy, and small-numbers cases were read as equiprobability. Two prompt revisions fixed those; the one weak spot left is correct small-samples reasoning. This is why the AI never decides a diagnosis by itself.

**Honest limits.** Thinkprint has not been tested with real students; the noisy virtual students are simulated too. The 66 AI test explanations were written by the team in student style, and each accuracy number comes from one run. It covers one topic with 18 questions, and Groq's free tier allows about 100 requests per day per model.

## Try it in two minutes

```bash
git clone https://github.com/SannyDermawan/Thinkprint.git
cd Thinkprint
npm install
npm test        # 74 tests
npm run dev     # http://localhost:5173
```

The app works without a key: the diagnosis, simulations and class view need no AI, and the AI features show as resting. To run the AI routes locally, use `vercel dev` and put your own key in `.env.local` (git-ignored):

```bash
GROQ_API_KEY=your-own-key-here
```

## Tests

| Suite | Command | Result |
|---|---|---|
| Diagnosis rules, item bank, result codes | `npx vitest run tests/classify.test.ts` | 42 passed |
| Virtual students | `npx vitest run tests/personas.test.ts` | 9 passed |
| Noisy virtual students | `npx vitest run tests/noisy.test.ts` (table: `npx tsx scripts/noisy-students.ts`) | 6 passed |
| API validation and fallbacks | `npx vitest run tests/api.test.ts` | 17 passed |
| All | `npm test` | 74 passed |
| AI accuracy on a deployment | `npx tsx scripts/eval-ai.ts https://<deployment>` or open `/#/eval` | 63/66 on the last run |

## Environment

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Groq key for `/api/explain` and `/api/tutor`. Set it in Vercel's Environment Variables, or in `.env.local` for `vercel dev`. Optional: without it the AI rests |

## API

```http
POST /api/explain
{ "itemId": "gf1", "text": "tails has to come up soon to even it out" }

200 { "ok": true, "result": { "label": "gamblers", "evidence": "tails has to come up soon", "confidence": 0.9, "feedback": "..." } }
200 { "ok": false, "reason": "resting" }
```

```http
POST /api/tutor
{ "family": "gamblers", "messages": [{ "role": "user", "content": "why isn't tails due?" }] }

200 { "ok": true, "reply": "..." }
200 { "ok": false, "reason": "resting" }
```

`400 invalid` for a bad body, `429 limit` when the rate limit is reached.

## Under the hood

| Path | What it holds |
|---|---|
| `src/content/items.json` | 18 original questions, each reason mapped to an idea, plus sources |
| `src/content/ai-eval.json` | 66 labelled explanations for the AI evaluation (36 original + 30 held out while revising the prompt) |
| `src/lib/classify.ts` | The three-tier rules and family combination |
| `src/lib/resultCode.ts` | `TP1-` result codes, 6 bits per question |
| `src/lib/personas.ts` | Virtual students |
| `src/pages/` | Landing, Check, Result, Explore with 6 simulations, Teacher, Eval |
| `api/` | Vercel functions `explain` and `tutor`, with `_lib` for the Groq client, validation and rate limit |
| `blender/` | Procedural Blender scenes and the WebP export script for every 3D render |
| `tests/` | Vitest suites |
| `docs/` | Research notes, design notes, AI evaluation, story and video script |

## Constraints and roadmap

- **Free by design.** The only server is two Vercel functions on Groq's free tier. No database, accounts or paid services.
- **One topic today.** Probability, 6 misconceptions, 18 questions. The same three-tier engine can take other topics.
- **Next:** a pilot with real classes and pre/post re-checks, teacher-made question banks, Google Classroom export, then new topics such as forces, fractions and algebra.

## Business model

Planned, not active. Everything in the live app is free.

- **Students:** free forever. The check, gap map and simulations.
- **Teacher Pro (about $3 a month, a hypothesis to test):** many classes, reports, custom question banks and Classroom export. One class stays free.
- **Schools and platforms:** a yearly school licence, or a per-student API for tutoring platforms.

## Research and credits

- **Three-tier tests:** Treagust (1988); Peşman & Eryılmaz (2010); Hasan, Bagayoko & Kelley (1999).
- **Misconceptions:** Tversky & Kahneman (1971, 1974, 1983); Kahneman & Tversky (1972); Lecoutre (1992); Fischbein & Schnarch (1997); Gauvrit & Morsanyi (2014); Bar-Hillel (1980); Gigerenzer & Hoffrage (1995). Full references and how each was checked: [docs/RESEARCH.md](docs/RESEARCH.md).
- **Questions are original.** Classic studies only inspired their structure.
- **Inspiration** for "don't stop at the answer": Chomp, which asks for a second layer after each answer. The answer, reason and confidence format itself comes from three-tier test research.
- **AI disclosure:** built with Claude Code (Anthropic) as a coding agent. The product uses open models hosted on Groq.
- **Fonts:** Plus Jakarta Sans and JetBrains Mono (SIL Open Font License 1.1).

## License

MIT. Educational prototype, not a graded assessment.
