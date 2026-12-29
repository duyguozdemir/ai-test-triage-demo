## Scorer fixes

Known scorer problems. Open ones are not fixed in the code; the human labels correct them.

- **Open (seen in c4/REQ-A/3, scorer v2):** unquoted requirement messages followed by extra words (e.g. "Invalid email or password. message appears") are flagged as OTHER; human labels correct this. The same expected results also count as `COVERED_WRONG_VALUE` and citation `MISMATCH`, and no human label corrects those two, so c4's rule-based coverage and citation validity are too low.
- **Fixed (seen on REQ-D, 2026-12-29):** straight and curly quotes and apostrophes are normalised before texts are compared, and an apostrophe inside a word no longer ends a quoted text. "This item can't be returned." (D-R9) was cut at "can" and counted as wrong in all 9 REQ-D runs. Held-out numbers before → after, c1 / c3 / c4: clear-rule coverage 20 / 33 / 40 → 23 / 36 / 43 of 60; valid citations n/a / 69 of 80 / 72 of 84 → n/a / 72 of 80 / 75 of 84; OTHER-n items 12 / 9 / 6 → 9 / 6 / 3. The table before the fix is in `results/summary-heldout-v2.md`. All REQ-A/B numbers and labels are identical before and after.
