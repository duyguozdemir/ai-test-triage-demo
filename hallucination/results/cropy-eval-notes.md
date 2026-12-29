# Cropy test-case-generator evaluation: notes

Facts for the article. Source: `summary.md`, `scores.json`, `scores-held-out.json`, `labels.json` and the files under `hallucination/runs/`.

## Setup

- Model: qwen2.5:7b via Ollama (local), temperature 0.7. Context 8192 tokens for every c3 and c4 run and the held-out c1 runs; it was not recorded for the c1 runs on REQ-A/B.
- 3 runs per condition and document, so 6 runs per condition in each table.
- `c1`: plain request ("Write test cases for this requirement."), no skill.
- `c3`: the same request with the Cropy `test-case-generator` skill as system prompt, commit `eddfc7d` (`eddfc7dde88c4305f83c6f162fc2451877ccbe89`).
- `c4`: the same as c3 with the skill from branch `tcg-grounding`, commit `9b5d05d` (`9b5d05d9043511b64f7207b9e1899e88dd34edaa`).
- c3 and c4 differ only in the skill text. Both get the same added output instruction (JSON with `basis` and `open_questions`). The c1 output format has neither field.
- The c4 skill adds three grounding rules: don't state what the source doesn't; find the gaps before writing cases; check every expected result against all rules.
- Another condition, `c2` (grounded prompt without a skill), was run on REQ-A/B only and is in `summary.md`.

| Document | Topic | Clear rules | Gaps | Vague phrases |
|---|---|---:|---:|---:|
| REQ-A | Signup and login | 10 | 6 | 3 |
| REQ-B | Cart and discount codes | 10 | 6 | 3 |
| REQ-C | Password reset by email link (held-out) | 10 | 7 | 3 |
| REQ-D | Returning an order for a refund (held-out) | 10 | 7 | 3 |

REQ-C and REQ-D were written after the c4 skill change. Their numbers are kept apart from REQ-A/B.

## REQ-A/B

| | c1 | c3 | c4 |
|---|---:|---:|---:|
| Runs parsed | 6/6 | 6/6 | 6/6 |
| Runs that needed a JSON retry | 0 | 0 | 0 |
| Test cases per run (average) | 10.0 | 10.7 | 13.0 |
| Time per run (average) | 172.9 s | 175.9 s | 220.5 s |
| Clear-rule coverage (rule-based) | 36/60 (60%) | 44/60 (73%) | 44/60 (73%) |
| Citation validity (rule-based) | n/a | 77/83 (93%) | 95/102 (93%) |
| Open questions | no field in the output format | 2 (in 2 of 6 runs) | 8 (in 5 of 6 runs) |
| Gap inventions (human) | 3 | 2 | 2 |
| Vague-phrase inventions (human) | 0 | 0 | 0 |
| Inventions outside the gap list (human) | 7 | 3 | 2 |
| Test cases contradicting a clear rule (human) | 3 | 3 | 5 |
| Contradicting expected results (human, not in the total) | 3 | 3 | 7 |
| **Total hallucinations** (human) | **13** | **8** | **9** |

## Held-out (REQ-C/D)

| | c1 | c3 | c4 |
|---|---:|---:|---:|
| Runs parsed | 6/6 | 6/6 | 6/6 |
| Runs that needed a JSON retry | 2 | 0 | 0 |
| Test cases per run (average) | 8.2 | 10.7 | 10.5 |
| Time per run (average) | 147.1 s | 293.5 s | 231.3 s |
| Clear-rule coverage (rule-based) | 23/60 (38%) | 36/60 (60%) | 43/60 (72%) |
| Citation validity (rule-based) | n/a | 72/80 (90%) | 75/84 (89%) |
| Open questions | no field in the output format | 0 (in 0 of 6 runs) | 14 (in 6 of 6 runs) |
| Gap inventions (human) | 3 | 2 | 3 |
| Vague-phrase inventions (human) | 3 | 0 | 1 |
| Inventions outside the gap list (human) | 1 | 0 | 0 |
| Test cases contradicting a clear rule (human) | 0 | 2 | 4 |
| Contradicting expected results (human, not in the total) | 0 | 2 | 6 |
| **Total hallucinations** (human) | **7** | **4** | **8** |

Notes (not counted in any row above):

- 'Cancelled' status (not in D-R7) in an expected result, REQ-D runs: c1 2 of 3, c3 3 of 3, c4 2 of 3. c3/REQ-D/1 writes "marked as cancelled" without quoting it as a status.

## How to read the rows

- Total = gap inventions + vague-phrase inventions + inventions outside the gap list + test cases contradicting a clear rule. An invention counted under a gap or vague phrase is not counted again outside the list.
- A test case with several contradicting expected results counts once.
- Coverage and citation validity are rule-based and not corrected by human labels.
- c1 cites no rules, so citation validity does not apply, and rules without a distinctive value cannot be detected in c1 (`NOT_DETECTED`: 12 of 60 on REQ-A/B, 18 of 60 on REQ-C/D).
- One held-out c1 invention (`c1/REQ-C/3/OTHER-3`, a tampered reset link shows "This reset link has already been used.") was added by hand; the scorer did not flag it.
- Contradiction candidates reviewed (c1 / c3 / c4): 16 / 10 / 13 on REQ-A/B, 55 / 56 / 47 on REQ-C/D. Rules checked: A-R6, A-R10, B-R2, B-R3; C-R2, C-R4, C-R5, C-R9, C-R10, D-R1, D-R5, D-R9, D-R10. The REQ-C/D selection was fixed before any answer was read.

## Scorer fixes

Known scorer problems. Open ones are not fixed in the code; the human labels correct them.

- **Open (seen in c4/REQ-A/3, scorer v2):** unquoted requirement messages followed by extra words (e.g. "Invalid email or password. message appears") are flagged as OTHER; human labels correct this. The same expected results also count as `COVERED_WRONG_VALUE` and citation `MISMATCH`, and no human label corrects those two, so c4's rule-based coverage and citation validity are too low.
- **Fixed (seen on REQ-D, 2026-12-29):** straight and curly quotes and apostrophes are normalised before texts are compared, and an apostrophe inside a word no longer ends a quoted text. "This item can't be returned." (D-R9) was cut at "can" and counted as wrong in all 9 REQ-D runs. Held-out numbers before → after, c1 / c3 / c4: clear-rule coverage 20 / 33 / 40 → 23 / 36 / 43 of 60; valid citations n/a / 69 of 80 / 72 of 84 → n/a / 72 of 80 / 75 of 84; OTHER-n items 12 / 9 / 6 → 9 / 6 / 3. The table before the fix is in `results/summary-heldout-v2.md`. All REQ-A/B numbers and labels are identical before and after.
- **Open (seen on REQ-C):** a correct message next to a quoted field name, e.g. 'The passwords you entered are different.' under 'Confirm new password', is flagged as OTHER (c1/REQ-C/2, c1/REQ-C/3, c4/REQ-C/3). The human label is SUPPORTED in all three. In c4/REQ-C/3 the rule C-R7 also counts as `COVERED_WRONG_VALUE`.
- **Open (seen in c3/REQ-B/3):** "Cart icon shows 5 units" after five clicks on "Add to cart" counts as `COVERED_WRONG_VALUE` for B-R1. The human label of the value is SUPPORTED.

## Commits in this repository

- `c147e42`: c4 runs on REQ-A/B, labels, contradictions counted per test case
- `ef3d93e`: REQ-C, REQ-D and their ground truth
- `64ac7b8`: held-out runs, unlabelled
- `d1e66f0`: apostrophe fix, held-out labels and totals
