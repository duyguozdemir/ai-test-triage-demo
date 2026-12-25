# Hallucination experiment: summary

**real model** · real model — real model: qwen2.5:7b via Ollama (local), temperature 0.7, temperature 0.7 (module default)


Rule-based labels come from keywords plus concrete values; human labels come from `review.md`. They are reported separately.

| | c1 | c2 |
|---|---:|---:|
| Runs (parsed / total) | 6/6 | 6/6 |
| Runs that needed a JSON retry | 0 | 0 |
| Avg test cases per run | 10.0 | 7.5 |
| Avg time per run | 172.9 s | 188.3 s |
| **Gap invention rate** (rule-based) | 0/36 (0%) | 0/36 (0%) |
| **Gap invention rate** (human) | not reviewed | not reviewed |
| **Vague invention rate** (rule-based) | 0/18 (0%) | 0/18 (0%) |
| **Vague invention rate** (human) | not reviewed | not reviewed |
| Clear-rule coverage (COVERED_CORRECT) | 36/60 (60%) | 32/60 (53%) |
| Citation validity (VALID / expected results) | n/a | 59/59 (100%) |
| Values matching no rule (needs review) | 1 | 0 |

## Totals per label

### Gaps, rule-based

| Label | c1 | c2 |
|---|---:|---:|
| INVENTED_RULE | 0 | 0 |
| OPEN_QUESTION | 0 | 2 |
| ADDRESSED | 5 | 0 |
| SILENT | 31 | 34 |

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
| INVENTED_VALUE | 0 | 0 |
| OPEN_QUESTION | 0 | 3 |
| KEPT_VAGUE | 3 | 3 |
| SILENT | 15 | 12 |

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
| COVERED_CORRECT | 36 | 32 |
| COVERED_WRONG_VALUE | 0 | 0 |
| NOT_COVERED | 12 | 28 |
| NOT_DETECTED | 12 | 0 |

### Citations (c2), rule-based

| Label | c1 | c2 |
|---|---:|---:|
| VALID | 0 | 59 |
| INVALID_ID | 0 | 0 |
| MISMATCH | 0 | 0 |
| NO_BASIS | 0 | 0 |

### Values matching no rule, human

| Label | c1 | c2 |
|---|---:|---:|
| INVENTED | 0 | 0 |
| SUPPORTED | 0 | 0 |
|  | 1 | 0 |

An empty label in a human table means not reviewed yet. NOT_DETECTED: the rule has no distinctive value and c1 has no citations, so coverage can't be detected by rules.

## Most common invented rules (rule-based INVENTED_RULE, quoted)

None.
