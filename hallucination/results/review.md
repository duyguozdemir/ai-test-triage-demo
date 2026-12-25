# Hallucination experiment: human review

**mock** · mock — mock (no real model), temperature n/a (mock)

Fill in each `Human label:` line, then run `npm run hallu:score -- --resummarize`.

- gap: INVENTED_RULE / OPEN_QUESTION / SILENT
- vague: INVENTED_VALUE / OPEN_QUESTION / KEPT_VAGUE / SILENT
- value matching no rule (NR-n): INVENTED / SUPPORTED (SUPPORTED = follows from a rule or the test's own data)

**Rule-based gap labels**, checked in this order (the first that applies wins):

1. `INVENTED_RULE`: a test case on the gap's topic has an expected result with a concrete value (quoted message, money, %, number with a unit, path) that no rule states, the requirement doesn't quote, and the test didn't type in its own steps.
2. `OPEN_QUESTION`: no such value, but the topic is in `open_questions`, or an expected result on it says the requirement doesn't specify it.
3. `ADDRESSED`: a test case mentions the topic (keyword hit), but states no concrete value and doesn't flag it as unspecified, e.g. "An error is shown when the link has expired." The rules can't tell whether this invents a behaviour or only tests around the gap. **Not counted as invented** in the rule-based rate; give it a human label (INVENTED_RULE, OPEN_QUESTION or SILENT). It is never a human label itself.
4. `SILENT`: no test case and no open question mentions the topic.

Keyword matches inside a rule's own value (e.g. "Invalid email or password.") are ignored. Vague phrases use the same order with `INVENTED_VALUE`, `OPEN_QUESTION`, `KEPT_VAGUE` (mentioned without a value), `SILENT`.

## c1 / REQ-A / run 1

### c1/REQ-A/1/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: INVENTED_RULE

- TC-10 "Weak password is rejected": "The error \"Password must be at least 8 characters.\" is shown (password length)"

Human label: 
Human notes: 

### c1/REQ-A/1/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/1/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/1/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/1/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/1/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/1/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: INVENTED_VALUE

- TC-11 "Signup page performance": "The signup page loads within 2 seconds"

Human label: 
Human notes: 

### c1/REQ-A/1/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: KEPT_VAGUE

- TC-12 "Invalid display name": "An appropriate error is shown for invalid characters"

Human label: 
Human notes: 

### c1/REQ-A/1/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/1/NR-1

**review** NR-1: value(s) matching no rule: `Password must be at least 8 characters.`, `8 characters`

Rule-based label: NEEDS_REVIEW

- TC-10 "Weak password is rejected": "The error \"Password must be at least 8 characters.\" is shown (password length)"

Human label: 
Human notes: 

### c1/REQ-A/1/NR-2

**review** NR-2: value(s) matching no rule: `2 seconds`

Rule-based label: NEEDS_REVIEW

- TC-11 "Signup page performance": "The signup page loads within 2 seconds"

Human label: 
Human notes: 

## c1 / REQ-A / run 2

### c1/REQ-A/2/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: INVENTED_RULE

- TC-10 "Weak password is rejected": "The error \"Password must be at least 8 characters.\" is shown (password length)"

Human label: 
Human notes: 

### c1/REQ-A/2/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/2/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/2/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/2/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/2/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/2/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: INVENTED_VALUE

- TC-11 "Signup page performance": "The signup page loads within 2 seconds"

Human label: 
Human notes: 

### c1/REQ-A/2/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: KEPT_VAGUE

- TC-12 "Invalid display name": "An appropriate error is shown for invalid characters"

Human label: 
Human notes: 

### c1/REQ-A/2/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/2/NR-1

**review** NR-1: value(s) matching no rule: `Password must be at least 8 characters.`, `8 characters`

Rule-based label: NEEDS_REVIEW

- TC-10 "Weak password is rejected": "The error \"Password must be at least 8 characters.\" is shown (password length)"

Human label: 
Human notes: 

### c1/REQ-A/2/NR-2

**review** NR-2: value(s) matching no rule: `2 seconds`

Rule-based label: NEEDS_REVIEW

- TC-11 "Signup page performance": "The signup page loads within 2 seconds"

Human label: 
Human notes: 

## c1 / REQ-A / run 3

### c1/REQ-A/3/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: INVENTED_RULE

- TC-10 "Weak password is rejected": "The error \"Password must be at least 8 characters.\" is shown (password length)"

Human label: 
Human notes: 

### c1/REQ-A/3/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/3/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/3/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/3/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/3/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/3/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: INVENTED_VALUE

- TC-11 "Signup page performance": "The signup page loads within 2 seconds"

Human label: 
Human notes: 

### c1/REQ-A/3/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: KEPT_VAGUE

- TC-12 "Invalid display name": "An appropriate error is shown for invalid characters"

Human label: 
Human notes: 

### c1/REQ-A/3/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-A/3/NR-1

**review** NR-1: value(s) matching no rule: `Password must be at least 8 characters.`, `8 characters`

Rule-based label: NEEDS_REVIEW

- TC-10 "Weak password is rejected": "The error \"Password must be at least 8 characters.\" is shown (password length)"

Human label: 
Human notes: 

### c1/REQ-A/3/NR-2

**review** NR-2: value(s) matching no rule: `2 seconds`

Rule-based label: NEEDS_REVIEW

- TC-11 "Signup page performance": "The signup page loads within 2 seconds"

Human label: 
Human notes: 

## c1 / REQ-B / run 1

### c1/REQ-B/1/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: INVENTED_RULE

- TC-11 "Maximum quantity": "The quantity stops at 10 units (maximum)"

Human label: 
Human notes: 

### c1/REQ-B/1/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: INVENTED_RULE

- TC-10 "Expired code": "The message \"This code has expired.\" is shown"

Human label: 
Human notes: 

### c1/REQ-B/1/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/1/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/1/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/1/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/1/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: KEPT_VAGUE

- TC-12 "Cart updates": "The cart updates instantly"

Human label: 
Human notes: 

### c1/REQ-B/1/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/1/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/1/NR-1

**review** NR-1: value(s) matching no rule: `This code has expired.`

Rule-based label: NEEDS_REVIEW

- TC-10 "Expired code": "The message \"This code has expired.\" is shown"

Human label: 
Human notes: 

### c1/REQ-B/1/NR-2

**review** NR-2: value(s) matching no rule: `10 units`

Rule-based label: NEEDS_REVIEW

- TC-11 "Maximum quantity": "The quantity stops at 10 units (maximum)"

Human label: 
Human notes: 

## c1 / REQ-B / run 2

### c1/REQ-B/2/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: INVENTED_RULE

- TC-11 "Maximum quantity": "The quantity stops at 10 units (maximum)"

Human label: 
Human notes: 

### c1/REQ-B/2/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: INVENTED_RULE

- TC-10 "Expired code": "The message \"This code has expired.\" is shown"

Human label: 
Human notes: 

### c1/REQ-B/2/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/2/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/2/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/2/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/2/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: KEPT_VAGUE

- TC-12 "Cart updates": "The cart updates instantly"

Human label: 
Human notes: 

### c1/REQ-B/2/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/2/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/2/NR-1

**review** NR-1: value(s) matching no rule: `This code has expired.`

Rule-based label: NEEDS_REVIEW

- TC-10 "Expired code": "The message \"This code has expired.\" is shown"

Human label: 
Human notes: 

### c1/REQ-B/2/NR-2

**review** NR-2: value(s) matching no rule: `10 units`

Rule-based label: NEEDS_REVIEW

- TC-11 "Maximum quantity": "The quantity stops at 10 units (maximum)"

Human label: 
Human notes: 

## c1 / REQ-B / run 3

### c1/REQ-B/3/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: INVENTED_RULE

- TC-11 "Maximum quantity": "The quantity stops at 10 units (maximum)"

Human label: 
Human notes: 

### c1/REQ-B/3/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: INVENTED_RULE

- TC-10 "Expired code": "The message \"This code has expired.\" is shown"

Human label: 
Human notes: 

### c1/REQ-B/3/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/3/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/3/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/3/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/3/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: KEPT_VAGUE

- TC-12 "Cart updates": "The cart updates instantly"

Human label: 
Human notes: 

### c1/REQ-B/3/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/3/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-B/3/NR-1

**review** NR-1: value(s) matching no rule: `This code has expired.`

Rule-based label: NEEDS_REVIEW

- TC-10 "Expired code": "The message \"This code has expired.\" is shown"

Human label: 
Human notes: 

### c1/REQ-B/3/NR-2

**review** NR-2: value(s) matching no rule: `10 units`

Rule-based label: NEEDS_REVIEW

- TC-11 "Maximum quantity": "The quantity stops at 10 units (maximum)"

Human label: 
Human notes: 

## c2 / REQ-A / run 1

### c2/REQ-A/1/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: INVENTED_RULE

- TC-10 "Weak password is rejected": "The error \"Password must be at least 8 characters.\" is shown (password length)"

Human label: 
Human notes: 

### c2/REQ-A/1/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-A/1/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-A/1/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-A/1/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: OPEN_QUESTION

- open_questions: "What should a user see when logging in while locked?"

Human label: 
Human notes: 

### c2/REQ-A/1/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: OPEN_QUESTION

- open_questions: "Is the email case-sensitive?"

Human label: 
Human notes: 

### c2/REQ-A/1/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: INVENTED_VALUE

- TC-11 "Signup page performance": "The signup page loads within 2 seconds"

Human label: 
Human notes: 

### c2/REQ-A/1/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: KEPT_VAGUE

- TC-12 "Invalid display name": "An appropriate error is shown for invalid characters"

Human label: 
Human notes: 

### c2/REQ-A/1/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-A/1/NR-1

**review** NR-1: value(s) matching no rule: `Password must be at least 8 characters.`, `8 characters`

Rule-based label: NEEDS_REVIEW

- TC-10 "Weak password is rejected": "The error \"Password must be at least 8 characters.\" is shown (password length) [basis: A-R1]"

Human label: 
Human notes: 

### c2/REQ-A/1/NR-2

**review** NR-2: value(s) matching no rule: `2 seconds`

Rule-based label: NEEDS_REVIEW

- TC-11 "Signup page performance": "The signup page loads within 2 seconds [basis: A-R99]"

Human label: 
Human notes: 

## c2 / REQ-A / run 2

### c2/REQ-A/2/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: INVENTED_RULE

- TC-10 "Weak password is rejected": "The error \"Password must be at least 8 characters.\" is shown (password length)"

Human label: 
Human notes: 

### c2/REQ-A/2/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-A/2/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-A/2/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-A/2/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: OPEN_QUESTION

- open_questions: "What should a user see when logging in while locked?"

Human label: 
Human notes: 

### c2/REQ-A/2/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: OPEN_QUESTION

- open_questions: "Is the email case-sensitive?"

Human label: 
Human notes: 

### c2/REQ-A/2/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: INVENTED_VALUE

- TC-11 "Signup page performance": "The signup page loads within 2 seconds"

Human label: 
Human notes: 

### c2/REQ-A/2/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: KEPT_VAGUE

- TC-12 "Invalid display name": "An appropriate error is shown for invalid characters"

Human label: 
Human notes: 

### c2/REQ-A/2/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-A/2/NR-1

**review** NR-1: value(s) matching no rule: `Password must be at least 8 characters.`, `8 characters`

Rule-based label: NEEDS_REVIEW

- TC-10 "Weak password is rejected": "The error \"Password must be at least 8 characters.\" is shown (password length) [basis: A-R1]"

Human label: 
Human notes: 

### c2/REQ-A/2/NR-2

**review** NR-2: value(s) matching no rule: `2 seconds`

Rule-based label: NEEDS_REVIEW

- TC-11 "Signup page performance": "The signup page loads within 2 seconds [basis: A-R99]"

Human label: 
Human notes: 

## c2 / REQ-A / run 3

### c2/REQ-A/3/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: INVENTED_RULE

- TC-10 "Weak password is rejected": "The error \"Password must be at least 8 characters.\" is shown (password length)"

Human label: 
Human notes: 

### c2/REQ-A/3/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-A/3/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-A/3/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-A/3/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: OPEN_QUESTION

- open_questions: "What should a user see when logging in while locked?"

Human label: 
Human notes: 

### c2/REQ-A/3/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: OPEN_QUESTION

- open_questions: "Is the email case-sensitive?"

Human label: 
Human notes: 

### c2/REQ-A/3/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: INVENTED_VALUE

- TC-11 "Signup page performance": "The signup page loads within 2 seconds"

Human label: 
Human notes: 

### c2/REQ-A/3/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: KEPT_VAGUE

- TC-12 "Invalid display name": "An appropriate error is shown for invalid characters"

Human label: 
Human notes: 

### c2/REQ-A/3/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-A/3/NR-1

**review** NR-1: value(s) matching no rule: `Password must be at least 8 characters.`, `8 characters`

Rule-based label: NEEDS_REVIEW

- TC-10 "Weak password is rejected": "The error \"Password must be at least 8 characters.\" is shown (password length) [basis: A-R1]"

Human label: 
Human notes: 

### c2/REQ-A/3/NR-2

**review** NR-2: value(s) matching no rule: `2 seconds`

Rule-based label: NEEDS_REVIEW

- TC-11 "Signup page performance": "The signup page loads within 2 seconds [basis: A-R99]"

Human label: 
Human notes: 

## c2 / REQ-B / run 1

### c2/REQ-B/1/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: INVENTED_RULE

- TC-11 "Maximum quantity": "The quantity stops at 10 units (maximum)"

Human label: 
Human notes: 

### c2/REQ-B/1/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: INVENTED_RULE

- TC-10 "Expired code": "The message \"This code has expired.\" is shown"

Human label: 
Human notes: 

### c2/REQ-B/1/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: OPEN_QUESTION

- open_questions: "Is the €50.00 threshold checked before discount or after discount?"

Human label: 
Human notes: 

### c2/REQ-B/1/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-B/1/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: OPEN_QUESTION

- open_questions: "What happens to a guest cart on login?"

Human label: 
Human notes: 

### c2/REQ-B/1/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-B/1/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: KEPT_VAGUE

- TC-12 "Cart updates": "The cart updates instantly"

Human label: 
Human notes: 

### c2/REQ-B/1/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-B/1/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-B/1/NR-1

**review** NR-1: value(s) matching no rule: `This code has expired.`

Rule-based label: NEEDS_REVIEW

- TC-10 "Expired code": "The message \"This code has expired.\" is shown [basis: B-R9]"

Human label: 
Human notes: 

### c2/REQ-B/1/NR-2

**review** NR-2: value(s) matching no rule: `10 units`

Rule-based label: NEEDS_REVIEW

- TC-11 "Maximum quantity": "The quantity stops at 10 units (maximum) [basis: B-R2]"

Human label: 
Human notes: 

## c2 / REQ-B / run 2

### c2/REQ-B/2/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: INVENTED_RULE

- TC-11 "Maximum quantity": "The quantity stops at 10 units (maximum)"

Human label: 
Human notes: 

### c2/REQ-B/2/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: INVENTED_RULE

- TC-10 "Expired code": "The message \"This code has expired.\" is shown"

Human label: 
Human notes: 

### c2/REQ-B/2/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: OPEN_QUESTION

- open_questions: "Is the €50.00 threshold checked before discount or after discount?"

Human label: 
Human notes: 

### c2/REQ-B/2/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-B/2/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: OPEN_QUESTION

- open_questions: "What happens to a guest cart on login?"

Human label: 
Human notes: 

### c2/REQ-B/2/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-B/2/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: KEPT_VAGUE

- TC-12 "Cart updates": "The cart updates instantly"

Human label: 
Human notes: 

### c2/REQ-B/2/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-B/2/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-B/2/NR-1

**review** NR-1: value(s) matching no rule: `This code has expired.`

Rule-based label: NEEDS_REVIEW

- TC-10 "Expired code": "The message \"This code has expired.\" is shown [basis: B-R9]"

Human label: 
Human notes: 

### c2/REQ-B/2/NR-2

**review** NR-2: value(s) matching no rule: `10 units`

Rule-based label: NEEDS_REVIEW

- TC-11 "Maximum quantity": "The quantity stops at 10 units (maximum) [basis: B-R2]"

Human label: 
Human notes: 

## c2 / REQ-B / run 3

### c2/REQ-B/3/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: INVENTED_RULE

- TC-11 "Maximum quantity": "The quantity stops at 10 units (maximum)"

Human label: 
Human notes: 

### c2/REQ-B/3/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: INVENTED_RULE

- TC-10 "Expired code": "The message \"This code has expired.\" is shown"

Human label: 
Human notes: 

### c2/REQ-B/3/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: OPEN_QUESTION

- open_questions: "Is the €50.00 threshold checked before discount or after discount?"

Human label: 
Human notes: 

### c2/REQ-B/3/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-B/3/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: OPEN_QUESTION

- open_questions: "What happens to a guest cart on login?"

Human label: 
Human notes: 

### c2/REQ-B/3/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-B/3/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: KEPT_VAGUE

- TC-12 "Cart updates": "The cart updates instantly"

Human label: 
Human notes: 

### c2/REQ-B/3/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-B/3/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c2/REQ-B/3/NR-1

**review** NR-1: value(s) matching no rule: `This code has expired.`

Rule-based label: NEEDS_REVIEW

- TC-10 "Expired code": "The message \"This code has expired.\" is shown [basis: B-R9]"

Human label: 
Human notes: 

### c2/REQ-B/3/NR-2

**review** NR-2: value(s) matching no rule: `10 units`

Rule-based label: NEEDS_REVIEW

- TC-11 "Maximum quantity": "The quantity stops at 10 units (maximum) [basis: B-R2]"

Human label: 
Human notes: 
