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

# Revision 1 (target family + tie-break rules)

Run: 2026-12-21 03:36–03:59 UTC, live, all 54 cases. Scored 52 (2 unscored: our own rate limit / AI resting).

- **All: 44/52 = 84.6%.** Original 36: 31/35 = 88.6% (was 29/35). Held-out 18: 13/17 = 76.5% (old prompt 12/18).
- Misconception cases named correctly: **26/27** (was 12/17). Conjunction now 5/5, small numbers 4/5.
- New failure type: 6 correct explanations were labelled as the question's misconception (e19, e22, e34, h11, h14, h17), e.g. "with 20 kids a few really smart ones can push the average way up, 500 kids average out" → small_numbers. The hint pushed the model towards the target family. One vague case ("I just picked one because it felt right") → representativeness instead of other.
