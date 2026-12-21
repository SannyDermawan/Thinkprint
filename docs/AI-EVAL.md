# AI accuracy evaluation

Run: 2026-12-21T04:35:51.849Z against https://thinkprint-five.vercel.app/api/explain (live, run from the #/eval page in a browser)
Cases: 66 (written by the team in student style, not real students). Scored: 66. Unscored because AI was resting: 0.

- **Label accuracy: 63/66 = 95.5%**
- Misconception cases labelled with the right misconception: 33/33
- Original set: 34/36 = 94.4%
- Held-out set 1 (written before revision 1): 17/18 = 94.4%
- Held-out set 2 (written before revision 2): 12/12 = 100.0%

Labels: GF gambler's fallacy, REP representativeness, EQ equiprobability, SN small numbers, BR base-rate neglect, CJ conjunction, OK correct idea, OTH other.

## Confusion matrix (rows = expected, columns = AI label)

| expected \ got | GF | REP | EQ | SN | BR | CJ | OK | OTH | REST |
|---|---|---|---|---|---|---|---|---|---|
| GF | 6 | · | · | · | · | · | · | · | · |
| REP | · | 5 | · | · | · | · | · | · | · |
| EQ | · | · | 5 | · | · | · | · | · | · |
| SN | · | · | · | 6 | · | · | · | · | · |
| BR | · | · | · | · | 5 | · | · | · | · |
| CJ | · | · | · | · | · | 6 | · | · | · |
| OK | · | · | · | 3 | · | · | 21 | · | · |
| OTH | · | · | · | · | · | · | · | 9 | · |

## Failures

- e19: expected **correct**, got **small_numbers** — "with only 10 babies a day the percentage jumps around way more than with 100"
- e22: expected **correct**, got **small_numbers** — "in only 10 shots luck can push her to 9/10 easily, over 200 shots it averages out near 70%"
- h11 (held-out): expected **correct**, got **small_numbers** — "with 20 kids a few really smart ones can push the average way up, 500 kids average out"
## How we got here (three live runs, all numbers kept)

| Run | Prompt | Cases scored | Label accuracy | Misconceptions named |
|---|---|---|---|---|
| 20 Dec | Original | 35 of 36 | 29/35 = 82.9% | 12/17 |
| 21 Dec, before revising | Original, held-out set 1 only | 18 of 18 | 12/18 = 66.7% | 5/10 |
| 21 Dec | Revision 1: tell the model which misconception each question was written to test, and how to tell neighbouring families apart | 52 of 54 | 44/52 = 84.6% | 26/27 |
| 21 Dec | Revision 2: decide "correct" first; text with no reason is "other" | 66 of 66 | **63/66 = 95.5%** | **33/33** |

- **Revision 1** fixed the two systematic errors from the first run: conjunction went from 0/3 to 5/5 and small numbers from 0/2 to 4/5. But it over-corrected. Six explanations that argued for the *correct* idea were labelled as the question's misconception (for example "with 20 kids a few really smart ones can push the average way up, 500 kids average out" → small numbers). That is the worse kind of error, because it would tell a student who is right that they hold a misconception.
- **Revision 2** asks the model to first check whether the student argues for the correct answer with the correct idea. Four of those six false alarms went away, and "I just picked one because it felt right" is now "other".
- **What is still wrong:** 3 correct small-samples explanations ("small groups swing more") are still labelled as the small-numbers misconception. Small numbers is the family where the right idea and the wrong one use the same words.

## Honest limits

- All 66 cases were written by the team in student style. None is real student writing.
- Held-out set 1 was written before revision 1 and not used to write it, but we saw its results before revision 2, so it is not fully independent for revision 2. Held-out set 2 (12 cases) was written before revision 2 and is the cleanest number we have: 12/12, but 12 cases is a small sample.
- Each number comes from one run of a sampled model (`openai/gpt-oss-20b`, temperature 0.2, falling back to `openai/gpt-oss-120b`). A rerun can differ by a case or two.
- This is why the AI reading still never changes a diagnosis on its own. The diagnosis comes from the student's answer, chosen reason and confidence (deterministic, 68 tests). The AI label is shown as a suggestion and only counts if the student confirms "Yes, that's what I really think".
