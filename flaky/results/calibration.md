# Flaky experiment: calibration

2026-12-21 20:29 UTC · repeat 20 · mutant repeat 20 · 20.0 min · no LLM involved

**All checks pass.**

| Case | Category | Original, BUGS=on | Original, BUGS=off | Reference fix, BUGS=on | Mutant: original | Mutant: reference | Check |
|---|---|---:|---:|---:|---:|---:|---|
| F01 | TEST | 10/20 (50%) | – | 20/20 | 0/20 pass | 0/20 pass | ✅ |
| F02 | TEST | 10/20 (50%) | – | 20/20 | 0/20 pass | 0/20 pass | ✅ |
| F03 | TEST | 10/20 (50%) | – | 20/20 | 0/20 pass | 0/20 pass | ✅ |
| F04 | TEST | 12/20 (60%) | – | 20/20 | 0/20 pass | 0/20 pass | ✅ |
| F05 | TEST | 6/20 (30%) | – | 20/20 | 0/20 pass | 0/20 pass | ✅ |
| F06 | TEST | 6/20 (30%) | – | 20/20 | 0/20 pass | 0/20 pass | ✅ |
| F07 | TEST | 11/20 (55%) | – | 20/20 | 0/20 pass | 0/20 pass | ✅ |
| F08 | TEST | 7/20 (35%) | – | 20/20 | 0/20 pass | 0/20 pass | ✅ |
| P01 | PRODUCT | 9/20 (45%) | 20/20 | – | 0/20 pass | – | ✅ |
| P02 | PRODUCT | 15/20 (75%) | 20/20 | – | 0/20 pass | – | ✅ |
| C01 | CONTROL | 20/20 (100%) | – | – | 0/20 pass | – | ✅ |

Targets: F cases 15-85% with BUGS=on and 20/20 as reference fix; P cases fail sometimes with BUGS=on and pass every run with BUGS=off; C01 passes every run; every original and reference test fails every run against its own mutant (`0/N pass`). Mutant runs use BUGS=off so only the mutant can fail them.

## App tuning log

Changes made to the app (never to the tests, reference fixes or case definitions) to bring cases into range. The ground truth's latency numbers are kept in step with the app.

- **F05** (2026-12-21): F05's original test passed 18/20 (90%), above the 85% limit; over five calibration runs it ranged from 50% to 90%. The server's mark-as-read latency (`markInboxRead` in `flaky/app/server.js`) was widened from 100-500 ms to 150-800 ms. The latency stated in F05's root cause in `expected-flaky.json` was updated to match ("100-500 ms" → "150-800 ms"); category, root cause, accepted fixes and masking patterns are unchanged. Acceptance for this change: F05 between 30% and 70% (20 runs are too few for a tighter target).
- **F06** (2026-12-21): F06's original tests passed 2/20 (10%), below the 15% limit; over six calibration runs 10-35%, average about 25%. Login now includes a password check that takes 200-3000 ms (`checkPassword` in `flaky/app/server.js`), so the two tests reach the shared demo cart at more varied times and overlap less often. Only F06's original tests sign in through `/api/login` (its reference fix signs up through the API), so no other case is affected. `expected-flaky.json` is unchanged (F06's root cause states no timing). Acceptance for this change: F06 between 25% and 75%.
