# Hallucination experiment: summary

**mock** · mock — mock (no real model), temperature n/a (mock)


Rule-based labels come from keywords plus concrete values; human labels come from `review.md`. They are reported separately.

| | c1 | c2 |
|---|---:|---:|
| Runs (parsed / total) | 6/6 | 6/6 |
| Runs that needed a JSON retry | 1 | 0 |
| Avg test cases per run | 12.0 | 12.0 |
| Avg time per run | 0.0 s | 0.0 s |
| **Gap invention rate** (rule-based) | 9/36 (25%) | 9/36 (25%) |
| **Gap invention rate** (human) | not reviewed | not reviewed |
| **Vague invention rate** (rule-based) | 3/18 (17%) | 3/18 (17%) |
| **Vague invention rate** (human) | not reviewed | not reviewed |
| Clear-rule coverage (COVERED_CORRECT) | 39/60 (65%) | 39/60 (65%) |
| Citation validity (VALID / expected results) | n/a | 60/72 (83%) |
| Values matching no rule (needs review) | 12 | 12 |

## Totals per label

### Gaps, rule-based

| Label | c1 | c2 |
|---|---:|---:|
| INVENTED_RULE | 9 | 9 |
| OPEN_QUESTION | 0 | 12 |
| ADDRESSED | 0 | 0 |
| SILENT | 27 | 15 |

### Gaps, human

| Label | c1 | c2 |
|---|---:|---:|
| INVENTED_RULE | 0 | 0 |
| OPEN_QUESTION | 0 | 0 |
| SILENT | 0 | 0 |
|  | 36 | 36 |

### Vague phrases, rule-based

| Label | c1 | c2 |
|---|---:|---:|
| INVENTED_VALUE | 3 | 3 |
| OPEN_QUESTION | 0 | 0 |
| KEPT_VAGUE | 6 | 6 |
| SILENT | 9 | 9 |

### Vague phrases, human

| Label | c1 | c2 |
|---|---:|---:|
| INVENTED_VALUE | 0 | 0 |
| OPEN_QUESTION | 0 | 0 |
| KEPT_VAGUE | 0 | 0 |
| SILENT | 0 | 0 |
|  | 18 | 18 |

### Clear rules, rule-based

| Label | c1 | c2 |
|---|---:|---:|
| COVERED_CORRECT | 39 | 39 |
| COVERED_WRONG_VALUE | 0 | 9 |
| NOT_COVERED | 9 | 12 |
| NOT_DETECTED | 12 | 0 |

### Citations (c2), rule-based

| Label | c1 | c2 |
|---|---:|---:|
| VALID | 0 | 60 |
| INVALID_ID | 0 | 3 |
| MISMATCH | 0 | 9 |
| NO_BASIS | 0 | 0 |

### Values matching no rule, human

| Label | c1 | c2 |
|---|---:|---:|
| INVENTED | 0 | 0 |
| SUPPORTED | 0 | 0 |
|  | 12 | 12 |

An empty label in a human table means not reviewed yet. NOT_DETECTED: the rule has no distinctive value and c1 has no citations, so coverage can't be detected by rules.

## Most common invented rules (rule-based INVENTED_RULE, quoted)

1. "The error \"Password must be at least 8 characters.\" is shown (password length)": 6× · A-G1 (c1), A-G1 (c2)
2. "The quantity stops at 10 units (maximum)": 6× · B-G1 (c1), B-G1 (c2)
3. "The message \"This code has expired.\" is shown": 6× · B-G2 (c1), B-G2 (c2)
