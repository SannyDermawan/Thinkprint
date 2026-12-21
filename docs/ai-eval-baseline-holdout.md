# Held-out baseline (old prompt)

Run: 2026-12-21 03:32–03:34 UTC, live /api/explain, prompt as of commit 31a80cc (before the revision). 18 held-out cases (h01–h18), written before the prompt was changed.

- **Label accuracy: 12/18 = 66.7%**

Failures:
- h03 expected gamblers, got representativeness — "they keep having girls so probably another girl, its their pattern"
- h10 expected small_numbers, got equiprobability — "size doesnt matter, good schools are good no matter how many students"
- h12 expected small_numbers, got other — "big schools have more top students so they win more often"
- h14 expected correct, got base_rate — "most emails are normal so even 4% of them is more than the real spam that gets marked"
- h16 expected conjunction, got representativeness — "she loves animals so a nurse with a cat sounds more like her"
- h18 expected conjunction, got representativeness — "the cat detail matches her personality so that option is more probable"
