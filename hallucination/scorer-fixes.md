## Scorer fixes

Known scorer problems. Open ones are not fixed in the code; the human labels correct them.

- **Open (seen in c4/REQ-A/3, scorer v2):** unquoted requirement messages followed by extra words (e.g. "Invalid email or password. message appears") are flagged as OTHER; human labels correct this. The same expected results also count as `COVERED_WRONG_VALUE` and citation `MISMATCH`, and no human label corrects those two, so c4's rule-based coverage and citation validity are too low.
