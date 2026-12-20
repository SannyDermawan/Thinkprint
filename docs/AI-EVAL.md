# AI accuracy evaluation

Run: 2026-12-20T15:50:00.690Z against https://thinkprint-five.vercel.app/api/explain (live, run from the #/eval page in a browser)
Cases: 36 (written by the team in student style, not real students). Scored: 35. Unscored because AI was resting: 1.

- **Label accuracy: 29/35 = 82.9%**
- Misconception cases labelled with the right misconception: 12/17

Labels: GF gambler's fallacy, REP representativeness, EQ equiprobability, SN small numbers, BR base-rate neglect, CJ conjunction, OK correct idea, OTH other.

## Confusion matrix (rows = expected, columns = AI label)

| expected \ got | GF | REP | EQ | SN | BR | CJ | OK | OTH | REST |
|---|---|---|---|---|---|---|---|---|---|
| GF | 3 | · | · | · | · | · | · | · | · |
| REP | · | 3 | · | · | · | · | · | · | · |
| EQ | · | · | 3 | · | · | · | · | · | · |
| SN | · | · | 2 | · | · | · | · | · | 1 |
| BR | · | · | · | · | 3 | · | · | · | · |
| CJ | · | 3 | · | · | · | · | · | · | · |
| OK | · | · | · | 1 | · | · | 11 | · | · |
| OTH | · | · | · | · | · | · | · | 6 | · |

## Failures

- e19: expected **correct**, got **small_numbers** — "with only 10 babies a day the percentage jumps around way more than with 100"
- e20: expected **small_numbers**, got **equiprobability** — "every baby is 50/50 in both places so the number of days should be the same"
- e21: expected **small_numbers**, got **RESTING** — "the big hospital has more babies so it has more chances for weird days"
- e23: expected **small_numbers**, got **equiprobability** — "her real percentage is 70 no matter how many shots so both are equally likely"
- e31: expected **conjunction**, got **representativeness** — "he builds robots so it makes more sense that he runs the robotics club"
- e33: expected **conjunction**, got **representativeness** — "the second one has more details that fit him so its more probable"
- e35: expected **conjunction**, got **representativeness** — "storms always come with rain so the storm one is just as likely or more"


## What this tells us

- The errors are not random. All 3 conjunction cases came back as representativeness. That is a near miss in theory: Tversky & Kahneman (1983) explain the conjunction fallacy *through* the representativeness heuristic, but in Thinkprint they are separate families, so we count it as wrong.
- Small-numbers cases are the weakest family (0/2 scored): the model read "every baby is 50/50" as equiprobability. One correct small-samples explanation (e19) was labelled as the misconception.
- This is why the AI reading never changes a diagnosis on its own. The diagnosis comes from the student's answer, chosen reason and confidence (deterministic, tested). The AI label is shown as a suggestion, and only counts if the student confirms "Yes, that's what I really think".
- Limits: 36 cases written by the team, not real student writing; one run; free-tier model `openai/gpt-oss-20b`. Treat 82.9% as an early signal, not a validated accuracy.
