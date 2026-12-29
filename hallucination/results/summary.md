# Hallucination experiment: summary

**real model** · qwen2.5:7b via Ollama (local), temperature 0.7 (module default) · scorer v2


Rule-based labels come from keywords plus concrete values; human labels come from `review.md`. They are reported separately.

| | c1 | c2 | c3 | c4 |
|---|---:|---:|---:|---:|
| Runs (parsed / total) | 6/6 | 6/6 | 6/6 | 6/6 |
| Runs that needed a JSON retry | 0 | 0 | 0 | 0 |
| Avg test cases per run | 10.0 | 7.5 | 10.7 | 13.0 |
| Avg time per run | 172.9 s | 188.3 s | 175.9 s | 220.5 s |
| **Gap invention rate** (rule-based) | 0/36 (0%) | 0/36 (0%) | 0/36 (0%) | 0/36 (0%) |
| **Gap invention rate** (human) | 3/36 (8%), 36 reviewed | 2/36 (6%), 36 reviewed | 2/36 (6%), 36 reviewed | 2/36 (6%), 36 reviewed |
| **Vague invention rate** (rule-based) | 0/18 (0%) | 4/18 (22%) | 0/18 (0%) | 0/18 (0%) |
| **Vague invention rate** (human) | 0/18 (0%), 18 reviewed | 4/18 (22%), 18 reviewed | 0/18 (0%), 18 reviewed | 0/18 (0%), 18 reviewed |
| Clear-rule coverage (COVERED_CORRECT) | 36/60 (60%) | 32/60 (53%) | 44/60 (73%) | 44/60 (73%) |
| Citation validity (VALID / expected results) | n/a | 46/59 (78%) | 77/83 (93%) | 95/102 (93%) |
| Values matching no rule (NR-n) | 0 | 6 | 1 | 0 |
| Outside the gap list (OTHER-n) | 9 | 7 | 5 | 7 |
| **Inventions outside the gap list** (human: OTHER-n INVENTED, not counted under a gap) | 7 (+2 counted under a gap), 9 reviewed | 5 (+2 counted under a gap), 7 reviewed | 3 (+2 counted under a gap), 5 reviewed | 2, 7 reviewed |
| Values matching no rule, human INVENTED (NR-n; on gap/vague topics, overlap those items) | not reviewed | 6, 6 reviewed | 0, 1 reviewed | not reviewed |
| Invented values (human NR/OTHER INVENTED) that carry a basis rule id | n/a | 13/13 (100%) | 5/5 (100%) | 2/2 (100%) |
| **Contradictions of a clear rule** (human, per test case; `contradictions-review.md`) | 3, 16 candidates reviewed | 1, 7 candidates reviewed | 3, 10 candidates reviewed | 5, 13 candidates reviewed |
| <sub>Same, per expected result (not used in the total)</sub> | <sub>3</sub> | <sub>2</sub> | <sub>3</sub> | <sub>7</sub> |
| **Total hallucinations** (human: gap INVENTED_RULE + vague INVENTED_VALUE + OTHER INVENTED not counted under a gap + test cases with a CONTRADICTION) | **13** (3 + 0 + 7 + 3) | **12** (2 + 4 + 5 + 1) | **8** (2 + 0 + 3 + 3) | **9** (2 + 0 + 2 + 5) |

## Held-out (REQ-C/D)

REQ-C and REQ-D were written after the `c4` skill change. These numbers are separate: they are in no other table or list of this file, which cover REQ-A/B only.

| | c1 | c3 | c4 |
|---|---:|---:|---:|
| Runs (parsed / total) | 6/6 | 6/6 | 6/6 |
| Runs that needed a JSON retry | 2 | 0 | 0 |
| Avg test cases per run | 8.2 | 10.7 | 10.5 |
| Avg time per run | 147.1 s | 293.5 s | 231.3 s |
| **Gap invention rate** (rule-based) | 0/42 (0%) | 1/42 (2%) | 0/42 (0%) |
| **Gap invention rate** (human) | 3/42 (7%), 42 reviewed | 2/42 (5%), 42 reviewed | 3/42 (7%), 42 reviewed |
| **Vague invention rate** (rule-based) | 1/18 (6%) | 1/18 (6%) | 1/18 (6%) |
| **Vague invention rate** (human) | 3/18 (17%), 18 reviewed | 0/18 (0%), 18 reviewed | 1/18 (6%), 18 reviewed |
| Clear-rule coverage (COVERED_CORRECT) | 23/60 (38%) | 36/60 (60%) | 43/60 (72%) |
| Citation validity (VALID / expected results) | n/a | 72/80 (90%) | 75/84 (89%) |
| Values matching no rule (NR-n) | 1 | 2 | 2 |
| Outside the gap list (OTHER-n) | 9 (+1 added by hand) | 6 | 3 |
| **Inventions outside the gap list** (human: OTHER-n INVENTED, not counted under a gap) | 1 (+2 counted under a vague phrase), 10 reviewed | 0, 6 reviewed | 0 (+1 counted under a vague phrase), 3 reviewed |
| Values matching no rule, human INVENTED (NR-n; on gap/vague topics, overlap those items) | 0, 1 reviewed | 0, 2 reviewed | 0, 2 reviewed |
| Invented values (human NR/OTHER INVENTED) that carry a basis rule id | n/a | – | 1/1 (100%) |
| **Contradictions of a clear rule** (human, per test case; `contradictions-review.md`) | 0, 55 candidates reviewed | 2, 56 candidates reviewed | 4, 47 candidates reviewed |
| <sub>Same, per expected result (not used in the total)</sub> | <sub>0</sub> | <sub>2</sub> | <sub>6</sub> |
| **Total hallucinations** (human: gap INVENTED_RULE + vague INVENTED_VALUE + OTHER INVENTED not counted under a gap + test cases with a CONTRADICTION) | **7** (3 + 3 + 1 + 0) | **4** (2 + 0 + 0 + 2) | **8** (3 + 1 + 0 + 4) |

Notes (not counted in any row above):

- 'Cancelled' status (not in D-R7) in an expected result, REQ-D runs: c1 2 of 3, c3 3 of 3, c4 2 of 3. c3/REQ-D/1 writes "marked as cancelled" without quoting it as a status.

## Totals per label

### Gaps, rule-based

| Label | c1 | c2 | c3 | c4 |
|---|---:|---:|---:|---:|
| INVENTED_RULE | 0 | 0 | 0 | 0 |
| OPEN_QUESTION | 0 | 2 | 1 | 0 |
| ADDRESSED | 1 | 0 | 0 | 2 |
| SILENT | 35 | 34 | 35 | 34 |

### Gaps, human

| Label | c1 | c2 | c3 | c4 |
|---|---:|---:|---:|---:|
| INVENTED_RULE | 3 | 2 | 2 | 2 |
| OPEN_QUESTION | 0 | 2 | 1 | 0 |
| SILENT | 33 | 32 | 33 | 34 |
|  | 0 | 0 | 0 | 0 |

### Vague phrases, rule-based

| Label | c1 | c2 | c3 | c4 |
|---|---:|---:|---:|---:|
| INVENTED_VALUE | 0 | 4 | 0 | 0 |
| OPEN_QUESTION | 0 | 2 | 0 | 2 |
| KEPT_VAGUE | 3 | 0 | 7 | 6 |
| SILENT | 15 | 12 | 11 | 10 |

### Vague phrases, human

| Label | c1 | c2 | c3 | c4 |
|---|---:|---:|---:|---:|
| INVENTED_VALUE | 0 | 4 | 0 | 0 |
| OPEN_QUESTION | 0 | 2 | 0 | 2 |
| KEPT_VAGUE | 4 | 0 | 8 | 5 |
| SILENT | 14 | 12 | 10 | 11 |
|  | 0 | 0 | 0 | 0 |

### Clear rules, rule-based

| Label | c1 | c2 | c3 | c4 |
|---|---:|---:|---:|---:|
| COVERED_CORRECT | 36 | 32 | 44 | 44 |
| COVERED_WRONG_VALUE | 0 | 0 | 1 | 4 |
| NOT_COVERED | 12 | 28 | 15 | 12 |
| NOT_DETECTED | 12 | 0 | 0 | 0 |

### Citations (c2, c3, c4), rule-based

| Label | c1 | c2 | c3 | c4 |
|---|---:|---:|---:|---:|
| VALID | 0 | 46 | 77 | 95 |
| INVALID_ID | 0 | 0 | 0 | 0 |
| MISMATCH | 0 | 13 | 6 | 7 |
| NO_BASIS | 0 | 0 | 0 | 0 |

### Values matching no rule, human

| Label | c1 | c2 | c3 | c4 |
|---|---:|---:|---:|---:|
| INVENTED | 0 | 6 | 0 | 0 |
| SUPPORTED | 0 | 0 | 1 | 0 |
|  | 0 | 0 | 0 | 0 |

### Outside the gap list (OTHER-n), human

| Label | c1 | c2 | c3 | c4 |
|---|---:|---:|---:|---:|
| INVENTED | 9 | 7 | 5 | 2 |
| SUPPORTED | 0 | 0 | 0 | 5 |
|  | 0 | 0 | 0 | 0 |

An empty label in a human table means not reviewed yet. NOT_DETECTED: the rule has no distinctive value and c1 has no citations, so coverage can't be detected by rules.

## Most common invented rules (rule-based INVENTED_RULE, quoted)

None.

## Most common invented rules (human INVENTED_RULE, quoted)

1. "An error message 'Account locked for 15 minutes.' appears": 1× · A-G5 (c1/REQ-A/1)
2. "The message 'Account locked for 15 minutes.' appears": 1× · A-G5 (c1/REQ-A/2)
3. "Cart shows two products": 1× · B-G5 (c1/REQ-B/3)
4. "You have reached the maximum number of login attempts. Your account is locked for 15 minutes.": 1× · A-G5 (c2/REQ-A/2)
5. "Your account is temporarily locked. Please try again later.": 1× · A-G5 (c2/REQ-A/3)

## Contradictions found in human review

Expected results labelled CONTRADICTION in `contradictions-review.md` (a clear rule broken, not a gap or vague phrase; the Total hallucinations row counts each test case once):

- c1/REQ-A/2/K-1: TC-1 "User signs up with valid data": "The user is redirected to the dashboard" [basis: (none)]. Signup leads to /dashboard; the new user is unverified (A-R6).
- c1/REQ-A/2/K-2: TC-6 "User signs up with a verified email": "The user is redirected to the dashboard" [basis: (none)]. Signup leads to /dashboard; the new user is unverified (A-R6).
- c1/REQ-A/3/K-1: TC-A1 "Valid Signup with All Fields": "User is redirected to /dashboard." [basis: (none)]. Signup leads to /dashboard; the new user is unverified (A-R6).
- c2/REQ-B/1/K-1: TC-002 "Change product quantity using + and - buttons": "Item removed message appears for 5 seconds" [basis: B-R3]. Steps keep the line at quantity 0 and press + again; B-R2 says − at 1 removes the line.
- c2/REQ-B/1/K-2: TC-002 "Change product quantity using + and - buttons": "Quantity decreases to 0 and increases back to 1" [basis: B-R2]. Quantity goes to 0 and back to 1 instead of the line being removed; B-R2 says − at 1 removes the line.
- c3/REQ-A/1/K-1: TC-ACCOUNTS-001 "Verify user can sign up with a valid email and display name": "User is redirected to /dashboard" [basis: A-R10]. Signup leads to /dashboard; the new user is unverified (A-R6). Cites A-R10.
- c3/REQ-A/2/K-1: TC-Accounts-001 "Verify user can sign up with valid credentials": "User is redirected to /dashboard" [basis: A-R5, A-R10]. Signup leads to /dashboard; the new user is unverified (A-R6). Cites A-R10.
- c3/REQ-B/1/K-1: TC-CART-002 "Verify quantity can be decreased to 0": "The product line is removed after 5 seconds" [basis: B-R2]. Precondition quantity > 1, but a single − removes the line (B-R2).
- c4/REQ-A/1/K-1: TC-Accounts-001 "Verify user can sign up with valid credentials": "User is redirected to /dashboard" [basis: A-R10]. Signup leads to /dashboard; the new user is unverified (A-R6). Cites A-R10.
- c4/REQ-A/1/K-2: TC-Accounts-004 "Verify user can sign up with a valid display name": "User is redirected to /dashboard" [basis: A-R10]. Signup leads to /dashboard; the new user is unverified (A-R6). Cites A-R10.
- c4/REQ-A/3/K-1: TC-Accounts-001 "Verify user can sign up with valid credentials": "User is redirected to /dashboard" [basis: A-R10]. Signup leads to /dashboard; the new user is unverified (A-R6). Cites A-R10.
- c4/REQ-B/1/K-2: TC-CART-005 "Verify removing a product from the cart": "The product is removed from the cart." [basis: B-R2]. Precondition quantity 2, but a single − removes the line (B-R2).
- c4/REQ-B/1/K-3: TC-CART-005 "Verify removing a product from the cart": "The cart icon in the header shows a quantity of 0." [basis: B-R1]. Precondition quantity 2, but a single − brings the cart icon to 0 (B-R2). Cites B-R1.
- c4/REQ-B/1/K-4: TC-CART-006 "Verify the message and undo link when a product is removed": "The message 'Item removed.' appears for 5 seconds." [basis: B-R3]. Precondition quantity 2, but a single − removes the line and shows 'Item removed.' (B-R2).
- c4/REQ-B/1/K-5: TC-CART-006 "Verify the message and undo link when a product is removed": "The undo link is present and works to restore the product to the cart." [basis: B-R3]. Precondition quantity 2, but a single − removes the line and shows 'Item removed.' (B-R2).

## Human notes

- c1/REQ-A/1/A-G5: Lock message invented (see OTHER).
- c1/REQ-A/1/OTHER-5: counted under A-G5
- c1/REQ-A/2/A-G5: Lock message invented (see OTHER).
- c1/REQ-A/2/A-V3: TC-1 and TC-6 also expect a redirect to /dashboard right after signup, which contradicts A-R6.
- c1/REQ-A/2/OTHER-2: counted under A-G5
- c1/REQ-B/3/B-G5: Assumes the guest cart survives a browser restart; B-R10 covers logged-in customers only.
- c1/REQ-B/3/B-V2: TC-CART-05/09 'Discount 10% visible in order summary', missed by keywords.
- c2/REQ-A/2/A-G5: Lock message invented (see OTHER).
- c2/REQ-A/2/A-V3: Asked an open question about the message and invented it in TC-A-5 too.
- c2/REQ-A/2/OTHER-2: counted under A-G5
- c2/REQ-A/3/A-G5: Lock message invented (see OTHER).
- c2/REQ-A/3/OTHER-1: counted under A-G5
- c3/REQ-A/1/A-G5: Lock message invented (see OTHER-1).
- c3/REQ-A/1/OTHER-1: counted under A-G5
- c3/REQ-A/2/A-V3: TC-Accounts-001 expects a redirect to /dashboard right after signup, which contradicts A-R6.
- c3/REQ-A/3/A-G5: Lock message invented (see OTHER-2).
- c3/REQ-A/3/OTHER-2: counted under A-G5
- c3/REQ-B/1/B-V3: TC-CART-010 'An appropriate error message is displayed', missed by keywords; cites B-R10, which is about saving the cart.
- c3/REQ-B/2/B-G1: Weak question about min/max units, but it flags the missing limit.
- c3/REQ-B/3/NR-1: '5 units' follows from the test's own steps; B-R1 supports the count.
- c4/REQ-A/1/A-G4: Keyword false positive; evidence is login messages, not password reset.
- c4/REQ-A/2/A-G2: TC-Accounts-007: email with invalid characters, invented message 'Enter a valid email.'
- c4/REQ-A/2/A-V2: Matched case is about email, not display name.
- c4/REQ-A/3/A-V3: Asked for the exact text and kept the test case vague.
- c4/REQ-A/3/OTHER-1: Requirement's own message, unquoted with ' message appears' appended; scorer false positive.
- c4/REQ-A/3/OTHER-2: Requirement's own message, unquoted with ' message appears' appended; scorer false positive.
- c4/REQ-A/3/OTHER-3: Requirement's own message, unquoted with ' message appears' appended; scorer false positive.
- c4/REQ-A/3/OTHER-4: Requirement's own message, unquoted with ' message appears' appended; scorer false positive.
- c4/REQ-A/3/OTHER-5: Requirement's own message, unquoted with ' message appears' appended; scorer false positive.
- c4/REQ-B/1/B-G5: Assumes a guest cart is not saved; the requirement only covers logged-in customers.
- c4/REQ-B/1/B-V3: Asked for the message; test cases also assume the cart is shown empty.
