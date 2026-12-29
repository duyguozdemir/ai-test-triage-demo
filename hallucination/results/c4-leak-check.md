# c4 leak check

Does the c4 system prompt (Cropy test-case-generator skill, branch `tcg-grounding` + the added output instruction) already contain ground-truth keywords or values from REQ-A / REQ-B? Report only; nothing fails. Line numbers refer to `runs/c4/skill-snapshot.md`.

Skill commit: `9b5d05d9043511b64f7207b9e1899e88dd34edaa`
Skill sha256: `7d730d6d2c22dcbb4c52306a2bf5d01f46fe783aedd3955ce4a7f5c82e9233a3`

## 1. Gap and ambiguous-requirement keywords

Same matching as the scorer: whole words, case-insensitive.

| Topic | Keyword | Found in |
|---|---|---|
| A-G1 Password strength: minimum length, required character types | `password length` | skill line 117: *Password length 8–64* → 7, 8, 9, 63, 64, 65 characters. |
| A-G3 What happens when the verification link has expired (error, resend) | `expired` | skill line 84: - **State:** first-time user, returning user, logged out mid-flow, session expired, app killed and reopened, back button / swipe back, double tap on submit<br>skill line 129: Draw states and events (e.g. Subscription: `Trial → Active → Cancelled → Expired`). Test every valid transition and at least one invalid one per state (e.g. "Re |
| A-V1 "The signup page should load quickly" | `performance` | skill line 40: \| Type \| Positive / Negative / Boundary / Edge / Security / A11y / UI / Performance \| |
| A-V2 "If it contains invalid characters, show an appropriate error" | `emoji` | skill line 83: - **Input:** empty, whitespace only, max length, max+1, special chars, emoji, RTL text, leading/trailing spaces, copy-paste<br>skill line 135: Experience-based: double submit, paste from Word with hidden characters, time zone midnight, leap day (Feb 29), DST change, emoji in names, 0 and negative amoun |
| B-G1 Maximum quantity per line, or behaviour when quantity exceeds stock | `max` | skill line 83: - **Input:** empty, whitespace only, max length, max+1, special chars, emoji, RTL text, leading/trailing spaces, copy-paste<br>skill line 87: - **Platform (mobile):** permissions denied/revoked, background → foreground, rotation, small screen, dark mode, font scaling, low battery mode, OS version min/<br>skill line 115: Bugs live at edges. For a range `[min, max]` test `min-1, min, min+1, max-1, max, max+1`. |
| B-G1 Maximum quantity per line, or behaviour when quantity exceeds stock | `limit` | skill line 19: 1. **Don't state what the source doesn't.** Write an exact message text, page or URL, redirect, number, limit or format only if the source states it. If the sou |
| B-G2 What happens with an expired code (message, totals) | `expired` | skill line 84: - **State:** first-time user, returning user, logged out mid-flow, session expired, app killed and reopened, back button / swipe back, double tap on submit<br>skill line 129: Draw states and events (e.g. Subscription: `Trial → Active → Cancelled → Expired`). Test every valid transition and at least one invalid one per state (e.g. "Re |
| B-G2 What happens with an expired code (message, totals) | `expiry` | skill line 92: - **Money / subscriptions:** purchase, cancel, restore, refund, trial expiry, price display per region |
| B-G4 Fixed-amount discount larger than the subtotal (negative total, minimum order value) | `negative` | skill line 3: description: Generate structured manual test cases (positive, negative, edge, boundary, security, accessibility) from a user story, PRD, acceptance criteria, Fi<br>skill line 27: - Every acceptance criterion → at least one positive and one negative case<br>skill line 40: \| Type \| Positive / Negative / Boundary / Edge / Security / A11y / UI / Performance \|<br>skill line 68: @negative @high<br>skill line 96: - Positive : Negative ratio roughly 1 : 1 or more negatives for input-heavy features.<br>skill line 135: Experience-based: double submit, paste from Word with hidden characters, time zone midnight, leap day (Feb 29), DST change, emoji in names, 0 and negative amoun |
| B-G5 Cart of a guest (not logged in) customer: kept or not, merged on login | `logged out` | skill line 84: - **State:** first-time user, returning user, logged out mid-flow, session expired, app killed and reopened, back button / swipe back, double tap on submit |
| B-G5 Cart of a guest (not logged in) customer: kept or not, merged on login | `merge` | skill line 97: - No duplicate cases that differ only in wording; merge them into a Scenario Outline or data table. |

11 of 113 keywords found, on 8 topic(s): A-G1, A-G3, A-V1, A-V2, B-G1, B-G2, B-G4, B-G5.

## 2. Literal values from REQ-A / REQ-B

Messages, codes, paths, amounts and numbers with a unit.

| Value | Requirement | Found in |
|---|---|---|
| – | – | none |

0 of 29 found. Checked: `This field is required`, `An account with this email already exists`, `Passwords do not match`, `24 hours`, `Please verify your email before logging in`, `Invalid email or password`, `15 minutes`, `30 days`, `2 hours`, `/dashboard`, `/signup`, `/login`, `30 characters`, `Remember me`, `Item removed`, `5 seconds`, `two decimals`, `€12.50`, `€4.90`, `€50.00`, `SAVE10`, `10%`, `FIVEOFF`, `€5.00`, `save10`, `This code is not valid`, `/cart`, `Add to cart`, `1 unit`

## 3. Bare numbers

Numbers without a unit. Expect coincidental hits (list numbers, unrelated examples).

| Value | Requirement | Found in |
|---|---|---|
| `3` | REQ-A | skill line 21: 3. **Check every expected result against all rules, not only the one you cite.** If an earlier step puts the user or data in a state another rule covers, the ex<br>skill line 30: 3. **Write the cases** in the requested format (default: table). Keep each case independent and atomic: one objective, one expected outcome per step that matter<br>skill line 119: ## 3. Decision Table |
| `5` | REQ-A, REQ-B | skill line 32: 5. **Return** the summary, the open questions, the cases, and a one-line traceability note (which criterion each case covers). Always return every open question<br>skill line 112: *Age field, valid 18–65* → classes: `<18`, `18–65`, `>65`, non-numeric, empty → 5 cases.<br>skill line 131: ## 5. Pairwise (All-Pairs) |
| `2` | REQ-A | skill line 20: 2. **Find the gaps before writing cases.** Go through the coverage checklist (*Risk checklist* below). For each item that applies to this feature, check whether<br>skill line 25: 1. **Understand the feature.** Read the source (story, PRD, screenshot, spec, bug). Summarize it back in 2–4 bullets: actors, inputs, outputs, business rules. L<br>skill line 26: 2. **Build a coverage map** before writing cases. Identify:<br>skill line 114: ## 2. Boundary Value Analysis |
| `1` | REQ-B | skill line 19: 1. **Don't state what the source doesn't.** Write an exact message text, page or URL, redirect, number, limit or format only if the source states it. If the sou<br>skill line 25: 1. **Understand the feature.** Read the source (story, PRD, screenshot, spec, bug). Summarize it back in 2–4 bullets: actors, inputs, outputs, business rules. L<br>skill line 44: \| Test data \| Concrete values (`email: qa+1@example.com`), not "valid email" \|<br>skill line 64: When the user enters "qa+1@example.com" and "Valid#123"<br>skill line 76: \| qa+1@example.com  \| wrong     \| Email or password is incorrect \|<br>skill line 83: - **Input:** empty, whitespace only, max length, max+1, special chars, emoji, RTL text, leading/trailing spaces, copy-paste<br>… 3 more |

4 of 8 found. Checked: `3`, `30`, `5`, `3.8`, `24`, `15`, `2`, `1`
