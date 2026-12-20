# STORY.md — decisions and numbers (for the write-up)

## 20 Dec 2026
- Research done (docs/RESEARCH.md). Groq Llama models retired Aug 2026 → `openai/gpt-oss-20b` with strict JSON schema; fallback `openai/gpt-oss-120b`; then a local "AI is resting" fallback. Free/dev base limit ≈ 100 requests/day per model.
- Item bank: 6 misconception families × (2 Check items + 1 re-check item) = 18 original items, written from scratch (classic studies only inspired the structure). Every reason maps to `correct` or one misconception, with a verified source id.
- Classifier = PRD table 6.2 exactly. 12 table cases tested, plus combination priority and bank integrity. 51/51 tests pass (docs/test-output-classifier.txt).
- Virtual students: 7 deterministic personas, 7/7 match expected diagnosis. 1 seeded random clicker used as a sanity check only. No real students were tested.
- Result code: `TP1-` + 12 base64url characters (6 bits per item: answer, reason, confidence). No personal data.
- App built and deployed to Vercel (thinkprint-five.vercel.app), linked to GitHub so every push redeploys.
- Fallback proven live: before GROQ_API_KEY existed, submitting an explanation showed "AI feedback is resting — your diagnosis still works" and the check continued (screenshot kept by the owner). Also covered by tests: no key, 429 on first model, 500 on both, >8 s timeout, invalid JSON.
- After the owner added GROQ_API_KEY, the tutor answered live on the gambler's-fallacy page.
- Simulation sanity check, one live run: 10,000 flips → 293 streaks of 5+ heads → next flip tails 54.6% (noise around 50% with only ~300 streaks; more runs converge).
- AI accuracy, live run from the deployed #/eval page (36 team-written cases, 7 s apart, our own rate limit paused the run twice): 29/35 scored labels correct (82.9%), 12/17 misconception cases named correctly, 1 unscored (AI resting). Systematic errors: conjunction → representativeness (3/3), small numbers → equiprobability (2). Details in docs/AI-EVAL.md.
- Owner asked for a total redesign: fewer words, interactive sections, hyper-realistic 3D illustrations made in Blender, and an app that looks like a real product.
  - Landing rebuilt around one sentence a judge can read in a glance: "Same answer. Different understanding." The hero shows three students giving the same 50% answer and toggles between what a quiz sees (3/3 correct) and what Thinkprint sees (1 understands, 1 fragile, 1 misconception).
  - Sections are now things to do, not text to read: try a question, flip the three switches to see the rule table, flip misconception cards, run 10,000 coin flips, open accordions for method details.
  - 7 scenes modelled procedurally in Blender 5.3 (bpy) and rendered with Cycles: coins with reeded edges and embossed letters, numbered lottery balls, dice with boolean pips, glass jars, a 100-ball icon array, glass Venn discs. Two bugs found by looking at the renders: overlapping hero coins, and dice with no pips (the boolean cutter wasn't parented to the die).
  - App rebuilt as a product: sidebar shell (bottom tab bar on phones), Check with a question navigator, Result dashboard with KPI tiles, gap map, filterable question table and attempt history, Explore hub with progress, Class view with KPIs, per-family chart and CSV export.
