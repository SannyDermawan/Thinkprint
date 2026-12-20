# Thinkprint

**Diagnose misconceptions, not just mistakes.**

Thinkprint is a web app that finds what students *believe* about probability, not just whether their answer is right. Every question has three layers: the answer, the reason, and how sure the student is. A fixed, tested rule set (no AI) separates a confident misconception from an honest "not yet known". AI (Groq, free tier) adds two things multiple choice can't: it reads a student's own explanation, and it tutors inside six interactive simulations that test each misconception.

Live: https://thinkprint-five.vercel.app · Built for [ConstructEd 2026](https://constructed-2026.devpost.com/) (App/Software, theme: Understand and Diagnose).

## What it does

| Step | What happens |
|---|---|
| **Try it** | The landing page has one live three-tier question. Answer it and see how a normal quiz and Thinkprint judge the same response. |
| **Check** | 12 questions, 2 per misconception. Answer → reason → confidence (Guessing / Fairly sure / Very sure). Optional: explain in your own words; AI tags the idea and quotes the words that show it. |
| **Your Thinkprint** | *"Right answers: 9/12. Real understanding: 7/12."* A gap map gives each misconception a status: Understands, Fragile, Misconception or Not yet known. Right answers reached through a wrong reason are highlighted. |
| **Explore** | One simulation per misconception, an AI tutor limited to that idea, and a fresh re-check question with before/after status. |
| **Teachers** | Students share a short result code (`TP1-…`, no personal data). Teachers paste codes and get a class heatmap computed in the browser. |

The six misconceptions: gambler's fallacy, representativeness, equiprobability bias, law of small numbers, base-rate neglect, conjunction fallacy.

## How the diagnosis works

Per question (`src/lib/classify.ts`):

| Answer | Reason | Confidence | Status |
|---|---|---|---|
| right | right | fairly / very sure | Understands |
| right | right | guessing | Fragile |
| right | misconception X | any | Misconception X (*right answer, wrong reason*) |
| wrong | misconception X | fairly / very sure | Misconception X |
| wrong | any | guessing | Not yet known |
| wrong | right | any | Not yet known |

Per misconception, statuses combine with priority Misconception > Not yet known > Fragile > Understands. "Real understanding" counts questions with status Understands.

The AI reading of free text is shown as an extra signal. It changes the diagnosis only if the student confirms it ("Yes, that's what I really think").

## Evaluation

- **Classifier tests:** every row of the table above, combination rules, item-bank integrity and result codes: `npm test` (67 tests).
- **Virtual students:** 7 deterministic personas (expert, gambler's-fallacy believer, lucky guesser, right-answers-wrong-reasons, doubter, slipper, mixed) + a seeded random clicker. 7/7 deterministic personas get exactly the expected diagnosis (`tests/personas.test.ts`; the same table is computed live in the Method section).
- **AI accuracy:** 36 labelled explanations (`src/content/ai-eval.json`, written by the team in student style, including typos and Indonesian). Results: [`docs/AI-EVAL.md`](docs/AI-EVAL.md).
- **Limitations:** not tested with real students; 18 questions on one topic; AI test set written by the team; Groq's free tier allows about 100 requests per day per model.

## AI and reliability

- `api/explain.ts`: Groq `openai/gpt-oss-20b` with a strict JSON schema; `openai/gpt-oss-120b` as backup. The server checks the label is allowed and that the quoted evidence really appears in the student's text, otherwise the label becomes `other`.
- `api/tutor.ts`: tutor limited to the open simulation's concept, max ~120 words, at most 6 messages of history.
- Both: 8-second budget, 20 requests per 10 minutes per IP (best effort, per instance), 300/400-character input caps. Any failure returns `{ ok: false, reason: "resting" }` and the UI shows *"AI feedback is resting — your diagnosis still works."* Student text is not stored.

## Run locally

```bash
npm install
npm test           # classifier, personas, API fallbacks
npm run dev        # front end at http://localhost:5173
```

The AI routes are Vercel serverless functions. To run them locally use `vercel dev` with your own `GROQ_API_KEY` in `.env.local` (git-ignored). Without a key the app still works and the AI rests.

AI accuracy against a deployment: `npx tsx scripts/eval-ai.ts https://<deployment>` (or open `/#/eval` on the deployment).

If you edit `src/content/items.json`, run `npx tsx scripts/sync-api-bank.ts` (a test fails if the server copy is stale).

## Structure

```
src/content/items.json     18 original questions, reasons mapped to misconceptions + sources
src/content/ai-eval.json   36 labelled explanations for the AI evaluation
src/lib/classify.ts        three-tier classification (table above)
src/lib/resultCode.ts      TP1- result codes (6 bits per question)
src/lib/personas.ts        virtual students
src/pages/                 Landing, Check, Result, Explore (+ 6 simulations), Teacher
api/                       Vercel functions: explain, tutor (+ _lib: Groq client, validation, rate limit)
tests/                     Vitest suites
docs/                      RESEARCH, DESIGN, STORY, AI-EVAL
```

## Research basis

Three-tier diagnostic tests: Treagust (1988); Peşman & Eryılmaz (2010); Hasan, Bagayoko & Kelley (1999). Misconceptions: Tversky & Kahneman (1974, 1983, 1982 reprint of 1971); Kahneman & Tversky (1972); Lecoutre (1992); Fischbein & Schnarch (1997); Gauvrit & Morsanyi (2014); Bar-Hillel (1980); Gigerenzer & Hoffrage (1995). Full references with how each was verified: [`docs/RESEARCH.md`](docs/RESEARCH.md). All questions are original; classic studies only inspired their structure.

## Credits

- Inspiration for "don't stop at the answer": Chomp (Colosseum Renaissance, 3rd place Consumer Apps), which asks for a second layer after each answer. The answer/reason/confidence format itself comes from three-tier diagnostic test research.
- Built with Claude Code (Anthropic) as a coding agent. The product uses Groq-hosted open models.
- Fonts: Plus Jakarta Sans and JetBrains Mono (SIL Open Font License 1.1).

## License

MIT. Educational prototype, not a graded assessment.
