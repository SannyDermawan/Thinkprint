# Noisy virtual students

The 7 designed virtual students always click the same way, so they prove the rules but not that the diagnosis survives real, messy clicking. Here each designed student is copied 100 times per noise level. On every question, each of the three clicks can go astray with the given chance: the answer lands on another option, the reason on another reason, and the confidence slips one step (guess ↔ fairly ↔ very). 4 noise levels × 7 personas × 100 = 2,800 simulated students. The random numbers are seeded, so every run gives the same table (`npx tsx scripts/noisy-students.ts`, checked by `tests/noisy.test.ts`).

These are still simulated students, not real ones. Real students are not random in the same way.

## All 700 students per noise level

| Noise per click | Families diagnosed as designed | Students with all 6 exactly right | Real misconceptions missed | False misconception flags | False flags left after the re-check | Real misconceptions the re-check confirms |
|---|---|---|---|---|---|---|
| 0% | 100.0% | 100.0% | 0.0% | 0.0% | 0.0% | 100.0% |
| 5% | 87.2% | 47.0% | 0.0% | 9.3% | 0.5% | 96.6% |
| 10% | 76.6% | 27.4% | 0.6% | 19.2% | 2.3% | 94.1% |
| 20% | 57.6% | 14.0% | 1.7% | 36.0% | 6.8% | 84.9% |

How to read it: at 5% noise a student makes at least one slip on about 1 question in 7. "False misconception flags" counts families that were designed as Understands, Fragile or Not yet known but came out as Misconception. "After the re-check" answers that family's re-check question in Explore with the same noise and counts the flag only if the re-check says Misconception too.

## By persona

| Persona | Noise | Families as designed | All 6 right | Misconceptions missed | False flags | False flags after re-check |
|---|---|---|---|---|---|---|
| The expert | 5% | 81.7% | 31.0% | – | 8.2% | 0.7% |
| Gambler's-fallacy believer | 5% | 85.7% | 40.0% | 0.0% | 8.4% | 0.2% |
| Lucky guesser | 5% | 80.0% | 25.0% | – | 9.2% | 0.5% |
| Right answers, wrong reasons | 5% | 100.0% | 100.0% | 0.0% | 0.0% | 0.0% |
| The doubter | 5% | 88.3% | 46.0% | – | 11.7% | 0.3% |
| Knows the idea, slips on the answer | 5% | 92.3% | 59.0% | – | 7.7% | 0.5% |
| Mixed profile | 5% | 82.7% | 28.0% | 0.0% | 11.0% | 0.5% |
| The expert | 10% | 66.5% | 9.0% | – | 17.2% | 2.0% |
| Gambler's-fallacy believer | 10% | 71.2% | 11.0% | 1.0% | 19.8% | 2.0% |
| Lucky guesser | 10% | 71.7% | 15.0% | – | 13.7% | 2.0% |
| Right answers, wrong reasons | 10% | 99.8% | 99.0% | 0.2% | 0.0% | 0.0% |
| The doubter | 10% | 72.7% | 15.0% | – | 27.3% | 3.8% |
| Knows the idea, slips on the answer | 10% | 83.0% | 30.0% | – | 16.8% | 1.7% |
| Mixed profile | 10% | 71.7% | 13.0% | 1.5% | 21.0% | 2.3% |
| The expert | 20% | 40.0% | 0.0% | – | 35.3% | 7.7% |
| Gambler's-fallacy believer | 20% | 49.8% | 1.0% | 0.0% | 36.4% | 5.8% |
| Lucky guesser | 20% | 39.3% | 0.0% | – | 32.3% | 5.0% |
| Right answers, wrong reasons | 20% | 98.2% | 89.0% | 1.8% | 0.0% | 0.0% |
| The doubter | 20% | 53.5% | 1.0% | – | 46.5% | 9.8% |
| Knows the idea, slips on the answer | 20% | 67.3% | 6.0% | – | 31.8% | 5.7% |
| Mixed profile | 20% | 54.8% | 1.0% | 2.0% | 32.8% | 6.8% |

## What this tells us

- **Real misconceptions are hard to lose.** A student who truly holds a misconception still gets flagged almost every time, because both questions in the family point the same way.
- **False alarms grow with noise.** One slipped reason on a right answer is enough to mark the family Misconception, because the rule table treats a right answer with a wrong reason as a misconception and the worst status in a family wins. With only two questions per family, the check alone cannot tell a slip from a belief.
- **The re-check is the safeguard.** Most false alarms do not survive the fresh re-check question in Explore, while most real misconceptions do. That is why Thinkprint shows Before → After instead of treating one check as final, and why the result page sends the student to a simulation rather than giving a grade.
