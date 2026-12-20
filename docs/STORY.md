# STORY.md — decisions and numbers (for the write-up)

## 20 Dec 2026
- Research done (docs/RESEARCH.md). Groq Llama models retired Aug 2026 → `openai/gpt-oss-20b` with strict JSON schema; fallback `openai/gpt-oss-120b`; then a local "AI is resting" fallback. Free/dev base limit ≈ 100 requests/day per model.
- Item bank: 6 misconception families × (2 Check items + 1 re-check item) = 18 original items, written from scratch (classic studies only inspired the structure). Every reason maps to `correct` or one misconception, with a verified source id.
- Classifier = PRD table 6.2 exactly. 12 table cases tested, plus combination priority and bank integrity. 51/51 tests pass (docs/test-output-classifier.txt).
- Virtual students: 7 deterministic personas, 7/7 match expected diagnosis. 1 seeded random clicker used as a sanity check only. No real students were tested.
- Result code: `TP1-` + 12 base64url characters (6 bits per item: answer, reason, confidence). No personal data.
