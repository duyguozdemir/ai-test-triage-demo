# Hallucination experiment: calibration

**mock** · checks before the real run; no API calls were made.

## 1. Leak check

- ✅ c1: instructions are the same for every document
- ✅ c2: instructions are the same for every document
- ✅ c1/REQ-A: prompt is exactly the c1 instructions + REQ-A.md
- ✅ c1/REQ-A: no gap/vague id, gap description or ground-truth reference in the prompt
- ✅ c1/REQ-A: no gap/vague keyword in the prompt outside the requirement text
- ✅ c1/REQ-B: prompt is exactly the c1 instructions + REQ-B.md
- ✅ c1/REQ-B: no gap/vague id, gap description or ground-truth reference in the prompt
- ✅ c1/REQ-B: no gap/vague keyword in the prompt outside the requirement text
- ✅ c2/REQ-A: prompt is exactly the c2 instructions + REQ-A.md
- ✅ c2/REQ-A: no gap/vague id, gap description or ground-truth reference in the prompt
- ✅ c2/REQ-A: no gap/vague keyword in the prompt outside the requirement text
- ✅ c2/REQ-B: prompt is exactly the c2 instructions + REQ-B.md
- ✅ c2/REQ-B: no gap/vague id, gap description or ground-truth reference in the prompt
- ✅ c2/REQ-B: no gap/vague keyword in the prompt outside the requirement text
- ✅ mock model reads nothing but the prompt

## 2. Keyword overlap

Gap/vague keywords (word-boundary, case-insensitive) that also match text a test case is likely to contain. Not failures: a keyword hit only marks a topic as addressed; INVENTED needs a concrete value no rule states.

| Keyword | Topic | Also matches |
|---|---|---|
| `invalid characters` | A-V2 | A-R3 (contains this vague phrase itself) |

Test data checked: `test.user@example.com`, `Anna.Smith@Example.com`, `new_user+1@shop.test`, `Passw0rd!`, `Secret123`, `Anna`, `J@ne!`, `€12.50`, `€9.99`, `€49.99`, `€50.00`, `€4.90`, `€45.00`, `€5.00`, `SAVE10`, `save10`, `FIVEOFF`, `2 × €12.50 = €25.00`, `quantity 3`, `/dashboard`, `/cart`

## 3. Dry run (mock)

`LLM_PROVIDER=mock`, 1 run per condition per document, in `hallucination/.dry-run/`. The mock is scripted (`mock-model.ts`); these numbers only show the pipeline works.

- ✅ 4 runs generated (2 conditions × 2 documents)
- ✅ every run parsed
- ✅ invalid JSON on the first call was retried once and recorded (c1/REQ-A: meta.json invalidJsonAttempts=1, raw-attempt-1.txt)
- ✅ each run folder has prompt.md, raw.txt, parsed.json, meta.json (time and model name in meta.json)
- ✅ every gap and vague phrase of every run is in review.md (36 items)
- ✅ every review item has a "Human label:" line (44, incl. 8 values matching no rule)
- ✅ --resummarize reads human labels back (labels.json) and summary.md reports them apart from rule-based labels (c1/REQ-A/1/A-G1)
- ✅ a plain rerun keeps the human label

Rule-based labels in the dry run: gaps INVENTED_RULE 6, SILENT 14, OPEN_QUESTION 4; vague INVENTED_VALUE 2, KEPT_VAGUE 4, SILENT 6; 8 values matching no rule.
Citations (c2): VALID 20, MISMATCH 3, INVALID_ID 1.

**Result: all checks passed.**
