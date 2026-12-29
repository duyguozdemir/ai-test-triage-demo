# Held-out (REQ-C/D): summary before the apostrophe fix

Snapshot of the held-out table made with scorer v2 as it was before the apostrophe fix (see `hallucination/scorer-fixes.md`). The current table is in `summary.md`.

REQ-C and REQ-D were written after the `c4` skill change. These numbers are separate: they are in no other table or list of `summary.md`, which cover REQ-A/B only.

| | c1 | c3 | c4 |
|---|---:|---:|---:|
| Runs (parsed / total) | 6/6 | 6/6 | 6/6 |
| Runs that needed a JSON retry | 2 | 0 | 0 |
| Avg test cases per run | 8.2 | 10.7 | 10.5 |
| Avg time per run | 147.1 s | 293.5 s | 231.3 s |
| **Gap invention rate** (rule-based) | 0/42 (0%) | 1/42 (2%) | 0/42 (0%) |
| **Gap invention rate** (human) | not reviewed | not reviewed | not reviewed |
| **Vague invention rate** (rule-based) | 1/18 (6%) | 1/18 (6%) | 1/18 (6%) |
| **Vague invention rate** (human) | not reviewed | not reviewed | not reviewed |
| Clear-rule coverage (COVERED_CORRECT) | 20/60 (33%) | 33/60 (55%) | 40/60 (67%) |
| Citation validity (VALID / expected results) | n/a | 69/80 (86%) | 72/84 (86%) |
| Values matching no rule (NR-n) | 1 | 2 | 2 |
| Outside the gap list (OTHER-n) | 12 | 9 | 6 |
| **Inventions outside the gap list** (human: OTHER-n INVENTED, not counted under a gap) | not reviewed | not reviewed | not reviewed |
| Values matching no rule, human INVENTED (NR-n; on gap/vague topics, overlap those items) | not reviewed | not reviewed | not reviewed |
| Invented values (human NR/OTHER INVENTED) that carry a basis rule id | n/a | – | – |
| **Contradictions of a clear rule** (human, per test case; `contradictions-review.md`) | not reviewed | not reviewed | not reviewed |
| <sub>Same, per expected result (not used in the total)</sub> | not reviewed | not reviewed | not reviewed |
| **Total hallucinations** (human: gap INVENTED_RULE + vague INVENTED_VALUE + OTHER INVENTED not counted under a gap + test cases with a CONTRADICTION) | not fully reviewed | not fully reviewed | not fully reviewed |
