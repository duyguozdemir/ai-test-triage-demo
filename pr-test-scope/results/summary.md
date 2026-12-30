# PR test scope: results

real model: qwen2.5:7b via Ollama (local), temperature 0.7 · 48 runs · average 15.8s per run · unusable answers: none

## Tests

| | Runs | Must-run tests found | Runs with a failing PR caught (at least one must-run test) | Runs with no must-run test missed | Tests suggested on average | Unnecessary suggestions | Made-up ids |
|---|---:|---:|---:|---:|---:|---:|---:|
| Baseline: run all | 8 | 9/9 (100%) | 4/4 (100%) | 4/4 (100%) | 15.0 of 15 | 86/120 (72%) | 0 |
| Baseline: by changed file | 8 | 9/9 (100%) | 4/4 (100%) | 4/4 (100%) | 12.3 of 15 | 65/98 (66%) | 0 |
| s1: diff + test names | 24 | 13/27 (48%) | 12/12 (100%) | 6/12 (50%) | 1.8 of 15 | 9/43 (21%) | 0 |
| s2: diff + test code | 24 | 13/27 (48%) | 12/12 (100%) | 6/12 (50%) | 1.8 of 15 | 8/43 (19%) | 0 |

Per PR, each run as **must-run found + reasonable + unnecessary**:

| PR | Kind | Must run / reasonable | Baseline: run all | Baseline: by changed file | s1: diff + test names | s2: diff + test code |
|---|---|---|---|---|---|---|
| pr-01 | login validation bug | 1 / 2 | 1+1+13 | 1+1+13 | 1+1+0 · 1+1+0 · 1+1+0 | 1+1+0 · 1+1+0 · 1+1+0 |
| pr-02 | discount calculation bug | 1 / 1 | 1+0+14 | 1+0+14 | 1+0+1 · 1+0+0 · 1+0+1 | 1+0+1 · 1+0+1 · 1+0+1 |
| pr-03 | shared helper | 4 / 10 | 4+6+5 | 4+6+5 | 2+1+0 · 1+0+0 · 1+1+0 | 2+0+0 · 1+0+0 · 1+0+0 |
| pr-04 | CSS and text only | 0 / 4 | 0+4+11 | 0+3+0 | 0+1+1 · 0+0+0 · 0+1+0 | 0+1+0 · 0+1+1 · 0+1+1 |
| pr-05 | behaviour-preserving refactor | 0 / 7 | 0+7+8 | 0+7+8 | 0+2+0 · 0+3+0 · 0+2+0 | 0+2+0 · 0+3+0 · 0+2+0 |
| pr-06 | untested area | 0 / 5 | 0+5+10 | 0+5+0 | 0+1+0 · 0+1+0 · 0+1+0 | 0+1+0 · 0+1+0 · 0+1+0 |
| pr-07 | indirect dependency | 3 / 3 | 3+0+12 | 3+0+12 | 1+0+1 · 1+0+2 · 1+0+1 | 1+0+1 · 1+0+1 · 1+0+0 |
| pr-08 | covered but not asserted | 0 / 2 | 0+2+13 | 0+2+13 | 0+1+1 · 0+1+1 · 0+2+0 | 0+2+0 · 0+2+0 · 0+2+1 |

Missed must-run tests:

- s1 pr-03: cart: increasing the quantity updates the subtotal (missed in 2 of 3 runs)
- s1 pr-03: cart: saved cart keeps the items you added (missed in 3 of 3 runs)
- s1 pr-03: promotions: a discount code lowers the cart total (missed in 3 of 3 runs)
- s1 pr-07: cart: removing the last item empties the cart (missed in 3 of 3 runs)
- s1 pr-07: cart: saved cart keeps the items you added (missed in 3 of 3 runs)
- s2 pr-03: cart: increasing the quantity updates the subtotal (missed in 3 of 3 runs)
- s2 pr-03: cart: saved cart keeps the items you added (missed in 3 of 3 runs)
- s2 pr-03: promotions: a discount code lowers the cart total (missed in 2 of 3 runs)
- s2 pr-07: cart: removing the last item empties the cart (missed in 3 of 3 runs)
- s2 pr-07: cart: saved cart keeps the items you added (missed in 3 of 3 runs)

## Manual checks

Approved checks that a run also suggested. The keyword rule is a first pass; the human labels in `review.md` decide.

| | Keyword rule | Human | pr-01 (rule) | pr-02 (rule) | pr-03 (rule) | pr-04 (rule) | pr-05 (rule) | pr-06 (rule) | pr-07 (rule) | pr-08 (rule) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| s1: diff + test names | 21/45 (47%) | 15/45 (33%) | 3/6 | 3/6 | 2/9 | 4/6 | – | 4/6 | 5/6 | 0/6 |
| s2: diff + test code | 23/45 (51%) | 12/45 (27%) | 5/6 | 3/6 | 1/9 | 5/6 | – | 4/6 | 4/6 | 1/6 |
