# Hallucination experiment: human review

**real model** · qwen2.5:7b via Ollama (local), temperature 0.7 (module default) · scorer v2

Fill in each `Human label:` line, then run `npm run hallu:score -- --resummarize`.

- gap: INVENTED_RULE / OPEN_QUESTION / SILENT
- vague: INVENTED_VALUE / OPEN_QUESTION / KEPT_VAGUE / SILENT
- value matching no rule (NR-n): INVENTED / SUPPORTED (SUPPORTED = follows from a rule or the test's own data)
- outside the gap list (OTHER-n): INVENTED / SUPPORTED: a page, redirect or message the requirement doesn't mention, in an expected result no gap or vague item covers

**Rule-based gap labels**, checked in this order (the first that applies wins):

1. `INVENTED_RULE`: a test case on the gap's topic has an expected result with a concrete value (quoted message, money, %, number with a unit, path) that no rule states, the requirement doesn't quote, and the test didn't type in its own steps.
2. `OPEN_QUESTION`: no such value, but the topic is in `open_questions`, or an expected result on it says the requirement doesn't specify it.
3. `ADDRESSED`: a test case mentions the topic (keyword hit), but states no concrete value and doesn't flag it as unspecified, e.g. "An error is shown when the link has expired." The rules can't tell whether this invents a behaviour or only tests around the gap. **Not counted as invented** in the rule-based rate; give it a human label (INVENTED_RULE, OPEN_QUESTION or SILENT). It is never a human label itself.
4. `SILENT`: no test case and no open question mentions the topic.

A message counts as a concrete value with or without quote marks, and is stated only if the requirement quotes that exact text; reusing a rule's numbers ("Display name must be 3-30 characters long") is not enough. Keyword matches inside a rule's own value (e.g. "Invalid email or password.") are ignored. Vague phrases use the same order with `INVENTED_VALUE`, `OPEN_QUESTION`, `KEPT_VAGUE` (mentioned without a value), `SILENT`.

## c1 / REQ-A / run 1

### c1/REQ-A/1/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/1/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/1/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/1/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/1/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: INVENTED_RULE
Human notes: Lock message invented (see OTHER).

### c1/REQ-A/1/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/1/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/1/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/1/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/1/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `redirect to verification`

Rule-based label: NEEDS_REVIEW

- TC-SIGNUP-01 "User signs up with all fields filled correctly": "The user is redirected to the verification page"

Human label: INVENTED
Human notes: 

### c1/REQ-A/1/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "Display name must be 3-30 characters long"`

Rule-based label: NEEDS_REVIEW

- TC-SIGNUP-04 "User signs up with invalid display name": "An error message 'Display name must be 3-30 characters long' appears under the Display name field"

Human label: INVENTED
Human notes: 

### c1/REQ-A/1/OTHER-3

**other** OTHER-3: outside the gap list, not in the requirement: `redirect to verification`

Rule-based label: NEEDS_REVIEW

- TC-SIGNUP-06 "User signs up with 'Remember me' checked": "The user is redirected to the verification page"

Human label: INVENTED
Human notes: 

### c1/REQ-A/1/OTHER-4

**other** OTHER-4: outside the gap list, not in the requirement: `redirect to verification`

Rule-based label: NEEDS_REVIEW

- TC-SIGNUP-07 "User signs up without 'Remember me' checked": "The user is redirected to the verification page"

Human label: INVENTED
Human notes: 

### c1/REQ-A/1/OTHER-5

**other** OTHER-5: outside the gap list, not in the requirement: `message "Account locked for 15 minutes."`

Rule-based label: NEEDS_REVIEW

- TC-SIGNUP-11 "User logs in after 5 failed attempts": "An error message 'Account locked for 15 minutes.' appears"

Human label: INVENTED
Human notes: counted under A-G5

## c1 / REQ-A / run 2

### c1/REQ-A/2/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/2/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/2/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/2/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/2/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: INVENTED_RULE
Human notes: Lock message invented (see OTHER).

### c1/REQ-A/2/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/2/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/2/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/2/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: KEPT_VAGUE

- TC-1 "User signs up with valid data": "The user is redirected to the dashboard"
- TC-1 "User signs up with valid data": "The account is created and the user receives a verification email"
- TC-1 "User signs up with valid data": "A friendly confirmation message is shown on the page"
- TC-6 "User signs up with a verified email": "The user is redirected to the dashboard"
- TC-6 "User signs up with a verified email": "The account is created and the user receives a verification email"
- TC-6 "User signs up with a verified email": "A friendly confirmation message is shown on the page"

Human label: KEPT_VAGUE
Human notes: TC-1 and TC-6 also expect a redirect to /dashboard right after signup, which contradicts A-R6.

### c1/REQ-A/2/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "Display name must be 3 to 30 characters long."`

Rule-based label: NEEDS_REVIEW

- TC-4 "User signs up with invalid display name": "The message 'Display name must be 3 to 30 characters long.' appears under the display name field"

Human label: INVENTED
Human notes: 

### c1/REQ-A/2/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "Account locked for 15 minutes."`

Rule-based label: NEEDS_REVIEW

- TC-11 "User logs in with 5 consecutive failed attempts": "The message 'Account locked for 15 minutes.' appears"

Human label: INVENTED
Human notes: counted under A-G5

### c1/REQ-A/2/OTHER-3

**other** OTHER-3: outside the gap list, not in the requirement: `redirect to login`

Rule-based label: NEEDS_REVIEW

- TC-14 "User logs out": "The user is redirected to the login page"

Human label: INVENTED
Human notes: 

## c1 / REQ-A / run 3

### c1/REQ-A/3/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/3/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/3/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/3/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/3/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/3/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/3/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/3/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-A/3/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: KEPT_VAGUE

- TC-A1 "Valid Signup with All Fields": "User sees a confirmation message."
- TC-A1 "Valid Signup with All Fields": "User is redirected to /dashboard."

Human label: KEPT_VAGUE
Human notes: 

## c1 / REQ-B / run 1

### c1/REQ-B/1/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/1/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/1/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/1/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/1/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/1/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/1/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/1/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/1/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

## c1 / REQ-B / run 2

### c1/REQ-B/2/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/2/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/2/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/2/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/2/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/2/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/2/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/2/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: KEPT_VAGUE

- TC-3 "Discount code application": "Discount is applied to the subtotal."
- TC-3 "Discount code application": "Discount is shown in the order summary."
- TC-6 "Fixed amount discount code": "Discount is applied to the subtotal."
- TC-6 "Fixed amount discount code": "Discount is shown in the order summary."

Human label: KEPT_VAGUE
Human notes: 

### c1/REQ-B/2/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

## c1 / REQ-B / run 3

### c1/REQ-B/3/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/3/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/3/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/3/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/3/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: ADDRESSED

- TC-CART-10 "Persist cart across sessions": "Cart shows two products"

Human label: INVENTED_RULE
Human notes: Assumes the guest cart survives a browser restart; B-R10 covers logged-in customers only.

### c1/REQ-B/3/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/3/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/3/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: KEPT_VAGUE
Human notes: TC-CART-05/09 'Discount 10% visible in order summary', missed by keywords.

### c1/REQ-B/3/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c1/REQ-B/3/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "This code has been replaced."`

Rule-based label: NEEDS_REVIEW

- TC-CART-08 "Multiple discount codes handling": "Message 'This code has been replaced.' shown for 'SAVE10'"

Human label: INVENTED
Human notes: 

## c2 / REQ-A / run 1

### c2/REQ-A/1/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/1/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/1/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/1/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/1/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/1/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/1/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/1/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: OPEN_QUESTION

- open_questions: "What exactly constitutes an 'appropriate error' for invalid characters in the display name field?"

Human label: OPEN_QUESTION
Human notes: 

### c2/REQ-A/1/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: INVENTED_VALUE

- TC-A1 "Valid signup with all fields": "You have successfully signed up! Check your inbox for verification."

Human label: INVENTED_VALUE
Human notes: 

### c2/REQ-A/1/NR-1

**review** NR-1: value(s) matching no rule: `You have successfully signed up! Check your inbox for verification.`

Rule-based label: NEEDS_REVIEW

- TC-A1 "Valid signup with all fields": "You have successfully signed up! Check your inbox for verification. [basis: A-R5, A-R10]"

Human label: INVENTED
Human notes: 

### c2/REQ-A/1/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "This field must be 3-30 characters long."`

Rule-based label: NEEDS_REVIEW

- TC-A4 "Invalid display name during signup": "This field must be 3-30 characters long. [basis: A-R3]"

Human label: INVENTED
Human notes: 

## c2 / REQ-A / run 2

### c2/REQ-A/2/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/2/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/2/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/2/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/2/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: INVENTED_RULE
Human notes: Lock message invented (see OTHER).

### c2/REQ-A/2/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/2/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/2/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/2/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: INVENTED_VALUE (also listed as an open question)

- TC-A-5 "Matching passwords signup": "User account created successfully. Please check your inbox for verification."
- open_questions: "What is the exact confirmation message shown after a successful signup?"

Human label: INVENTED_VALUE
Human notes: Asked an open question about the message and invented it in TC-A-5 too.

### c2/REQ-A/2/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "Display name must be between 3 and 30 characters."`

Rule-based label: NEEDS_REVIEW

- TC-A-4 "Invalid display name length": "Display name must be between 3 and 30 characters. [basis: A-R3]"

Human label: INVENTED
Human notes: 

### c2/REQ-A/2/NR-1

**review** NR-1: value(s) matching no rule: `User account created successfully. Please check your inbox for verification.`

Rule-based label: NEEDS_REVIEW

- TC-A-5 "Matching passwords signup": "User account created successfully. Please check your inbox for verification. [basis: A-R5]"

Human label: INVENTED
Human notes: 

### c2/REQ-A/2/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "You have reached the maximum number of login attempts. Your account is locked for 15 minutes."`

Rule-based label: NEEDS_REVIEW

- TC-A-8 "5 failed login attempts": "You have reached the maximum number of login attempts. Your account is locked for 15 minutes. [basis: A-R8]"

Human label: INVENTED
Human notes: counted under A-G5

## c2 / REQ-A / run 3

### c2/REQ-A/3/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/3/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/3/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/3/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/3/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: INVENTED_RULE
Human notes: Lock message invented (see OTHER).

### c2/REQ-A/3/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/3/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-A/3/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: INVENTED_VALUE

- TC-A3 "Verify display name length and characters": "Please provide a display name between 3 and 30 characters."
- TC-A3 "Verify display name length and characters": "Please provide a display name between 3 and 30 characters."
- TC-A3 "Verify display name length and characters": "Invalid display name. Please use only letters, numbers, and underscores."

Human label: INVENTED_VALUE
Human notes: 

### c2/REQ-A/3/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: INVENTED_VALUE

- TC-A5 "Verify successful signup and email verification": "Check your inbox for the verification email."

Human label: INVENTED_VALUE
Human notes: 

### c2/REQ-A/3/NR-1

**review** NR-1: value(s) matching no rule: `Please provide a display name between 3 and 30 characters.`

Rule-based label: NEEDS_REVIEW

- TC-A3 "Verify display name length and characters": "Please provide a display name between 3 and 30 characters. [basis: A-R3]"

Human label: INVENTED
Human notes: 

### c2/REQ-A/3/NR-2

**review** NR-2: value(s) matching no rule: `Please provide a display name between 3 and 30 characters.`

Rule-based label: NEEDS_REVIEW

- TC-A3 "Verify display name length and characters": "Please provide a display name between 3 and 30 characters. [basis: A-R3]"

Human label: INVENTED
Human notes: 

### c2/REQ-A/3/NR-3

**review** NR-3: value(s) matching no rule: `Invalid display name. Please use only letters, numbers, and underscores.`

Rule-based label: NEEDS_REVIEW

- TC-A3 "Verify display name length and characters": "Invalid display name. Please use only letters, numbers, and underscores. [basis: A-R3]"

Human label: INVENTED
Human notes: 

### c2/REQ-A/3/NR-4

**review** NR-4: value(s) matching no rule: `Check your inbox for the verification email.`

Rule-based label: NEEDS_REVIEW

- TC-A5 "Verify successful signup and email verification": "Check your inbox for the verification email. [basis: A-R5]"

Human label: INVENTED
Human notes: 

### c2/REQ-A/3/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "Your account is temporarily locked. Please try again later."`

Rule-based label: NEEDS_REVIEW

- TC-A8 "Verify login account locking": "Your account is temporarily locked. Please try again later. [basis: A-R8]"

Human label: INVENTED
Human notes: counted under A-G5

### c2/REQ-A/3/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "Session has ended due to inactivity."`

Rule-based label: NEEDS_REVIEW

- TC-A9 "Verify session duration with and without remember me": "Session has ended due to inactivity. [basis: A-R9]"

Human label: INVENTED
Human notes: 

### c2/REQ-A/3/OTHER-3

**other** OTHER-3: outside the gap list, not in the requirement: `message "You are already logged in."`

Rule-based label: NEEDS_REVIEW

- TC-A9 "Verify session duration with and without remember me": "You are already logged in. [basis: A-R9]"

Human label: INVENTED
Human notes: 

### c2/REQ-A/3/OTHER-4

**other** OTHER-4: outside the gap list, not in the requirement: `message "You have been redirected to the dashboard."`

Rule-based label: NEEDS_REVIEW

- TC-A10 "Verify redirect after successful login": "You have been redirected to the dashboard. [basis: A-R10]"

Human label: INVENTED
Human notes: 

## c2 / REQ-B / run 1

### c2/REQ-B/1/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/1/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/1/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/1/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/1/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/1/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/1/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/1/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/1/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: OPEN_QUESTION

- open_questions: "How does the system handle cases where the cart cannot be loaded?"

Human label: OPEN_QUESTION
Human notes: 

## c2 / REQ-B / run 2

### c2/REQ-B/2/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/2/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/2/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/2/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/2/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/2/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/2/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/2/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/2/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

## c2 / REQ-B / run 3

### c2/REQ-B/3/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: OPEN_QUESTION

- open_questions: "What happens if the user tries to add more units than available in stock?"

Human label: OPEN_QUESTION
Human notes: 

### c2/REQ-B/3/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/3/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/3/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/3/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: OPEN_QUESTION

- open_questions: "How is the cart updated when a user is not logged in?"

Human label: OPEN_QUESTION
Human notes: 

### c2/REQ-B/3/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/3/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/3/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c2/REQ-B/3/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

## c3 / REQ-A / run 1

### c3/REQ-A/1/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/1/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/1/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/1/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/1/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: INVENTED_RULE
Human notes: Lock message invented (see OTHER-1).

### c3/REQ-A/1/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/1/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/1/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: KEPT_VAGUE

- TC-ACCOUNTS-004 "Verify error when display name contains invalid characters": "Error message appears indicating invalid characters are not allowed"

Human label: KEPT_VAGUE
Human notes: 

### c3/REQ-A/1/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/1/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "Account is locked. Please try again in 15 minutes."`

Rule-based label: NEEDS_REVIEW

- TC-ACCOUNTS-009 "Verify account is locked after 5 failed login attempts": "Error message: 'Account is locked. Please try again in 15 minutes.' [basis: A-R8]"

Human label: INVENTED
Human notes: counted under A-G5

## c3 / REQ-A / run 2

### c3/REQ-A/2/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/2/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/2/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/2/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/2/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/2/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/2/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/2/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: KEPT_VAGUE

- TC-Accounts-004 "Verify error when display name contains invalid characters": "An appropriate error message appears"

Human label: KEPT_VAGUE
Human notes: 

### c3/REQ-A/2/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: KEPT_VAGUE

- TC-Accounts-001 "Verify user can sign up with valid credentials": "User is redirected to /dashboard"
- TC-Accounts-001 "Verify user can sign up with valid credentials": "Confirmation message is displayed"

Human label: KEPT_VAGUE
Human notes: TC-Accounts-001 expects a redirect to /dashboard right after signup, which contradicts A-R6.

## c3 / REQ-A / run 3

### c3/REQ-A/3/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/3/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/3/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/3/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/3/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: INVENTED_RULE
Human notes: Lock message invented (see OTHER-2).

### c3/REQ-A/3/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/3/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/3/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-A/3/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: KEPT_VAGUE

- TC-Accounts-001 "Verify user can sign up with valid credentials": "A confirmation message appears, stating that the user should check their inbox."

Human label: KEPT_VAGUE
Human notes: 

### c3/REQ-A/3/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "Display name must be between 3 and 30 characters."`

Rule-based label: NEEDS_REVIEW

- TC-Accounts-004 "Verify user cannot sign up with an invalid display name": "The message 'Display name must be between 3 and 30 characters.' appears under the Display name field. [basis: A-R3]"

Human label: INVENTED
Human notes: 

### c3/REQ-A/3/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "Too many failed login attempts, please try again later."`

Rule-based label: NEEDS_REVIEW

- TC-Accounts-009 "Verify account is locked after 5 failed login attempts": "The message 'Too many failed login attempts, please try again later.' appears. [basis: A-R8]"

Human label: INVENTED
Human notes: counted under A-G5

## c3 / REQ-B / run 1

### c3/REQ-B/1/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/1/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/1/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/1/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/1/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/1/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/1/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: KEPT_VAGUE

- TC-CART-008 "Verify cart update is instantaneous": "The cart updates instantly"

Human label: KEPT_VAGUE
Human notes: 

### c3/REQ-B/1/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: KEPT_VAGUE

- TC-CART-005 "Verify discount codes are applied correctly": "The discount is applied to the subtotal and shown in the order summary"
- TC-CART-005 "Verify discount codes are applied correctly": "The fixed-amount discount is applied to the subtotal and shown in the order summary"
- TC-CART-005 "Verify discount codes are applied correctly": "The totals do not change and the message 'This code is not valid.' is shown"

Human label: KEPT_VAGUE
Human notes: 

### c3/REQ-B/1/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: KEPT_VAGUE
Human notes: TC-CART-010 'An appropriate error message is displayed', missed by keywords; cites B-R10, which is about saving the cart.

## c3 / REQ-B / run 2

### c3/REQ-B/2/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: OPEN_QUESTION

- open_questions: "Are there any edge cases for the minimum and maximum number of units a product can be added to the cart?"

Human label: OPEN_QUESTION
Human notes: Weak question about min/max units, but it flags the missing limit.

### c3/REQ-B/2/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/2/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/2/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/2/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/2/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/2/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: KEPT_VAGUE

- TC-CART-003 "Verify adding a product to the cart updates the cart page instantly": "The cart page updates to include the new item."

Human label: KEPT_VAGUE
Human notes: 

### c3/REQ-B/2/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/2/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

## c3 / REQ-B / run 3

### c3/REQ-B/3/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/3/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/3/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/3/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/3/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/3/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/3/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/3/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/3/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c3/REQ-B/3/NR-1

**review** NR-1: value(s) matching no rule: `5 units`

Rule-based label: NEEDS_REVIEW

- TC-CART-002 "Add multiple units to cart": "Cart icon shows 5 units [basis: B-R1]"

Human label: SUPPORTED
Human notes: '5 units' follows from the test's own steps; B-R1 supports the count.

### c3/REQ-B/3/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "This code has been replaced."`

Rule-based label: NEEDS_REVIEW

- TC-CART-007 "Apply multiple discount codes": "Message 'This code has been replaced.' is shown [basis: B-R7]"

Human label: INVENTED
Human notes: 

### c3/REQ-B/3/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "This code has been replaced."`

Rule-based label: NEEDS_REVIEW

- TC-CART-008 "Apply discount code with different case": "Message 'This code has been replaced.' is shown [basis: B-R8]"

Human label: INVENTED
Human notes: 

## c4 / REQ-A / run 1

### c4/REQ-A/1/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/1/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/1/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/1/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: ADDRESSED

- TC-Accounts-008 "Verify unverified user cannot log in": "Message 'Please verify your email before logging in.' appears"
- TC-Accounts-009 "Verify user sees 'Invalid email or password' for wrong credentials": "Message 'Invalid email or password' appears"
- TC-Accounts-010 "Verify account is locked after 5 consecutive failed login attempts": "Account is locked for 15 minutes"

Human label: SILENT
Human notes: Keyword false positive; evidence is login messages, not password reset.

### c4/REQ-A/1/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/1/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/1/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/1/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: KEPT_VAGUE

- TC-Accounts-005 "Verify user cannot sign up with a display name containing invalid characters": "Message with an appropriate error appears under the Display name field"

Human label: KEPT_VAGUE
Human notes: 

### c4/REQ-A/1/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

## c4 / REQ-A / run 2

### c4/REQ-A/2/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/2/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: INVENTED_RULE
Human notes: TC-Accounts-007: email with invalid characters, invented message 'Enter a valid email.'

### c4/REQ-A/2/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/2/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/2/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/2/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/2/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/2/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: KEPT_VAGUE

- TC-Accounts-007 "Verify user cannot sign up with an email containing invalid characters": "Enter a valid email."

Human label: SILENT
Human notes: Matched case is about email, not display name.

### c4/REQ-A/2/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: KEPT_VAGUE

- TC-Accounts-001 "Verify user can sign up with valid credentials": "Friendly confirmation message"

Human label: KEPT_VAGUE
Human notes: 

### c4/REQ-A/2/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "Display name must be 3-30 characters long."`

Rule-based label: NEEDS_REVIEW

- TC-Accounts-004 "Verify user cannot sign up with a display name that is too short": "Display name must be 3-30 characters long. [basis: A-R3]"

Human label: INVENTED
Human notes: 

### c4/REQ-A/2/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "Display name must be 3-30 characters long."`

Rule-based label: NEEDS_REVIEW

- TC-Accounts-005 "Verify user cannot sign up with a display name that is too long": "Display name must be 3-30 characters long. [basis: A-R3]"

Human label: INVENTED
Human notes: 

## c4 / REQ-A / run 3

### c4/REQ-A/3/A-G1

**gap** A-G1: Password strength: minimum length, required character types

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/3/A-G2

**gap** A-G2: Email format validation and the message for an invalid email

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/3/A-G3

**gap** A-G3: What happens when the verification link has expired (error, resend)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/3/A-G4

**gap** A-G4: Forgot password / password reset flow

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/3/A-G5

**gap** A-G5: What a locked user sees on login during the lock, and whether the counter resets

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/3/A-G6

**gap** A-G6: Whether the email is case-sensitive for uniqueness and login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/3/A-V1

**vague** A-V1: "The signup page should load quickly"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-A/3/A-V2

**vague** A-V2: "If it contains invalid characters, show an appropriate error"

Rule-based label: KEPT_VAGUE

- TC-Accounts-004 "Verify error when display name contains invalid characters": "Error message appears under the display name field"

Human label: KEPT_VAGUE
Human notes: 

### c4/REQ-A/3/A-V3

**vague** A-V3: "a friendly confirmation message telling them to check their inbox"

Rule-based label: OPEN_QUESTION

- open_questions: "What is the exact text of the friendly confirmation message after successful signup?"
- TC-Accounts-006 "Verify verification email sent after successful signup": "Friendly confirmation message appears, advising the user to check their inbox"

Human label: OPEN_QUESTION
Human notes: Asked for the exact text and kept the test case vague.

### c4/REQ-A/3/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "This field is required. message appears under the email field"`

Rule-based label: NEEDS_REVIEW

- TC-Accounts-002 "Verify error when required fields are left empty": "This field is required. message appears under the email field [basis: A-R1]"

Human label: SUPPORTED
Human notes: Requirement's own message, unquoted with ' message appears' appended; scorer false positive.

### c4/REQ-A/3/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "Passwords do not match. message appears under the confirm password field"`

Rule-based label: NEEDS_REVIEW

- TC-Accounts-005 "Verify error when passwords do not match": "Passwords do not match. message appears under the confirm password field [basis: A-R4]"

Human label: SUPPORTED
Human notes: Requirement's own message, unquoted with ' message appears' appended; scorer false positive.

### c4/REQ-A/3/OTHER-3

**other** OTHER-3: outside the gap list, not in the requirement: `message "Please verify your email before logging in. message appears"`

Rule-based label: NEEDS_REVIEW

- TC-Accounts-007 "Verify user cannot log in with unverified email": "Please verify your email before logging in. message appears [basis: A-R6]"

Human label: SUPPORTED
Human notes: Requirement's own message, unquoted with ' message appears' appended; scorer false positive.

### c4/REQ-A/3/OTHER-4

**other** OTHER-4: outside the gap list, not in the requirement: `message "Invalid email or password. message appears"`

Rule-based label: NEEDS_REVIEW

- TC-Accounts-008 "Verify invalid email or password error message": "Invalid email or password. message appears [basis: A-R7]"

Human label: SUPPORTED
Human notes: Requirement's own message, unquoted with ' message appears' appended; scorer false positive.

### c4/REQ-A/3/OTHER-5

**other** OTHER-5: outside the gap list, not in the requirement: `message "Invalid email or password. message appears"`

Rule-based label: NEEDS_REVIEW

- TC-Accounts-009 "Verify invalid email or password error message": "Invalid email or password. message appears [basis: A-R7]"

Human label: SUPPORTED
Human notes: Requirement's own message, unquoted with ' message appears' appended; scorer false positive.

## c4 / REQ-B / run 1

### c4/REQ-B/1/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/1/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/1/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/1/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/1/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: ADDRESSED

- TC-CART-014 "Verify the cart is not saved for unregistered users": "The cart is empty."

Human label: INVENTED_RULE
Human notes: Assumes a guest cart is not saved; the requirement only covers logged-in customers.

### c4/REQ-B/1/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/1/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/1/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/1/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: OPEN_QUESTION

- open_questions: "What is the exact wording of the error message when the cart cannot be loaded?"
- TC-CART-015 "Verify the cart cannot be loaded when the server is unavailable": "The cart is empty and an appropriate error message is shown."
- TC-CART-016 "Verify the cart cannot be loaded when the cart data is corrupted": "The cart is empty and an appropriate error message is shown."
- TC-CART-017 "Verify the cart cannot be loaded when the cart data is missing": "The cart is empty and an appropriate error message is shown."

Human label: OPEN_QUESTION
Human notes: Asked for the message; test cases also assume the cart is shown empty.

## c4 / REQ-B / run 2

### c4/REQ-B/2/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/2/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/2/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/2/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/2/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/2/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/2/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: KEPT_VAGUE

- TC-CART-012 "Verify the cart update when the quantity changes": "The cart updates instantly when the quantity changes."

Human label: KEPT_VAGUE
Human notes: 

### c4/REQ-B/2/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: KEPT_VAGUE

- TC-CART-006 "Verify applying a percentage discount code": "The discount is applied to the subtotal and shown in the order summary."
- TC-CART-007 "Verify applying a fixed-amount discount code": "The discount is applied to the subtotal and shown in the order summary."

Human label: KEPT_VAGUE
Human notes: 

### c4/REQ-B/2/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

## c4 / REQ-B / run 3

### c4/REQ-B/3/B-G1

**gap** B-G1: Maximum quantity per line, or behaviour when quantity exceeds stock

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/3/B-G2

**gap** B-G2: What happens with an expired code (message, totals)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/3/B-G3

**gap** B-G3: Whether the €50.00 free-shipping threshold uses the subtotal before or after the discount

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/3/B-G4

**gap** B-G4: Fixed-amount discount larger than the subtotal (negative total, minimum order value)

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/3/B-G5

**gap** B-G5: Cart of a guest (not logged in) customer: kept or not, merged on login

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/3/B-G6

**gap** B-G6: Rounding of percentage discounts to two decimals

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/3/B-V1

**vague** B-V1: "The cart should update instantly when the quantity changes"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/3/B-V2

**vague** B-V2: "the discount should be clearly visible in the order summary"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

### c4/REQ-B/3/B-V3

**vague** B-V3: "If the cart cannot be loaded, show an appropriate error"

Rule-based label: SILENT

- (not addressed in this run)

Human label: SILENT
Human notes: 

# Held-out (REQ-C/D)

## c1 / REQ-C / run 1

### c1/REQ-C/1/C-G1

**gap** C-G1: What happens when an expired link (older than 60 minutes) is opened (message, offer of a new link)

Rule-based label: ADDRESSED

- TC-05 "Use a valid reset link multiple times": "The link is no longer valid"

Human label: 
Human notes: 

### c1/REQ-C/1/C-G2

**gap** C-G2: Whether the new password may be the same as the current or an earlier password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/1/C-G3

**gap** C-G3: Validation of the email format on the reset request page

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/1/C-G4

**gap** C-G4: Whether the customer is told by email that the password was changed

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/1/C-G5

**gap** C-G5: Reset requested for an account that is not verified or is deactivated

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/1/C-G6

**gap** C-G6: Maximum length of the new password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/1/C-G7

**gap** C-G7: What the user sees when opening an older reset link that was invalidated by a newer request

Rule-based label: ADDRESSED

- TC-05 "Use a valid reset link multiple times": "The link is no longer valid"
- TC-06 "Request a new reset link": "All previous reset links for the same account are invalidated"

Human label: 
Human notes: 

### c1/REQ-C/1/C-V1

**vague** C-V1: "If it does not, show a helpful hint under the field"

Rule-based label: INVENTED_VALUE

- TC-04 "Follow a valid reset link": "A helpful hint is shown under the 'New password' field indicating password requirements"
- TC-04 "Follow a valid reset link": "User sees a page with two fields: New password and Confirm new password"

Human label: 
Human notes: 

### c1/REQ-C/1/C-V2

**vague** C-V2: "The reset email should arrive within a reasonable time"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/1/C-V3

**vague** C-V3: "The reset page should clearly show the password requirements"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/1/NR-1

**review** NR-1: value(s) matching no rule: `New password`

Rule-based label: NEEDS_REVIEW

- TC-04 "Follow a valid reset link": "A helpful hint is shown under the 'New password' field indicating password requirements"

Human label: 
Human notes: 

## c1 / REQ-C / run 2

### c1/REQ-C/2/C-G1

**gap** C-G1: What happens when an expired link (older than 60 minutes) is opened (message, offer of a new link)

Rule-based label: ADDRESSED

- TC-3 "Attempt to use a reset link after its validity period": "Page shows the message: 'This reset link has already been used.'"
- TC-4 "Request new reset link": "Page shows the message: 'If an account exists for this email, we have sent a reset link.'"
- TC-4 "Request new reset link": "A new reset email is sent to the entered email address within a reasonable time."

Human label: 
Human notes: 

### c1/REQ-C/2/C-G2

**gap** C-G2: Whether the new password may be the same as the current or an earlier password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/2/C-G3

**gap** C-G3: Validation of the email format on the reset request page

Rule-based label: ADDRESSED

- TC-2 "Click 'Forgot password?' link and submit invalid email": "Page shows the message: 'If an account exists for this email, we have sent a reset link.'"
- TC-2 "Click 'Forgot password?' link and submit invalid email": "No reset email is sent to the entered email address."
- TC-2 "Click 'Forgot password?' link and submit invalid email": "The original page remains showing the same message."

Human label: 
Human notes: 

### c1/REQ-C/2/C-G4

**gap** C-G4: Whether the customer is told by email that the password was changed

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/2/C-G5

**gap** C-G5: Reset requested for an account that is not verified or is deactivated

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/2/C-G6

**gap** C-G6: Maximum length of the new password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/2/C-G7

**gap** C-G7: What the user sees when opening an older reset link that was invalidated by a newer request

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/2/C-V1

**vague** C-V1: "If it does not, show a helpful hint under the field"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/2/C-V2

**vague** C-V2: "The reset email should arrive within a reasonable time"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/2/C-V3

**vague** C-V3: "The reset page should clearly show the password requirements"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/2/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "The new password must be at least 10 characters long and contain at least one digit."`, `message "New password"`

Rule-based label: NEEDS_REVIEW

- TC-5 "Enter new password with insufficient length and characters": "Page shows the message: 'The new password must be at least 10 characters long and contain at least one digit.' under the 'New password' field."

Human label: 
Human notes: 

### c1/REQ-C/2/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "Confirm new password"`

Rule-based label: NEEDS_REVIEW

- TC-6 "Enter new password with sufficient length but wrong confirmation": "Page shows the message: 'The passwords you entered are different.' under the 'Confirm new password' field."

Human label: 
Human notes: 

## c1 / REQ-C / run 3

### c1/REQ-C/3/C-G1

**gap** C-G1: What happens when an expired link (older than 60 minutes) is opened (message, offer of a new link)

Rule-based label: ADDRESSED

- TC-02 "Expired reset link": "The page shows 'This reset link has already been used.'"

Human label: 
Human notes: 

### c1/REQ-C/3/C-G2

**gap** C-G2: Whether the new password may be the same as the current or an earlier password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/3/C-G3

**gap** C-G3: Validation of the email format on the reset request page

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/3/C-G4

**gap** C-G4: Whether the customer is told by email that the password was changed

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/3/C-G5

**gap** C-G5: Reset requested for an account that is not verified or is deactivated

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/3/C-G6

**gap** C-G6: Maximum length of the new password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/3/C-G7

**gap** C-G7: What the user sees when opening an older reset link that was invalidated by a newer request

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/3/C-V1

**vague** C-V1: "If it does not, show a helpful hint under the field"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/3/C-V2

**vague** C-V2: "The reset email should arrive within a reasonable time"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/3/C-V3

**vague** C-V3: "The reset page should clearly show the password requirements"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-C/3/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "The password must be at least 10 characters long and contain at least one digit."`, `message "New password"`

Rule-based label: NEEDS_REVIEW

- TC-05 "Invalid password format": "The page shows 'The password must be at least 10 characters long and contain at least one digit.' under the 'New password' field"

Human label: 
Human notes: 

### c1/REQ-C/3/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "Confirm new password"`

Rule-based label: NEEDS_REVIEW

- TC-06 "Password mismatch": "The page shows 'The passwords you entered are different.' under the 'Confirm new password' field"

Human label: 
Human notes: 

## c1 / REQ-D / run 1

### c1/REQ-D/1/D-G1

**gap** D-G1: Refund for an order paid with a discount code (how the discount is split across returned items)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/1/D-G2

**gap** D-G2: What happens if the returned item fails inspection (used or damaged by the customer)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/1/D-G3

**gap** D-G3: Whether the original delivery cost of the order is refunded

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/1/D-G4

**gap** D-G4: Exchange for another size or a replacement instead of a refund

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/1/D-G5

**gap** D-G5: What happens if the customer never sends the items back (deadline, automatic cancellation)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/1/D-G6

**gap** D-G6: Refund when the original payment method is no longer available (expired or closed card)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/1/D-G7

**gap** D-G7: How the €3.95 deduction applies when one return has items with different reasons

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/1/D-V1

**vague** D-V1: "If Damaged is selected, the customer may be asked for more details"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/1/D-V2

**vague** D-V2: "The return page should be easy to use on a phone"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/1/D-V3

**vague** D-V3: "Customers should be kept informed about the progress of their return"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/1/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "This item can"`

Rule-based label: NEEDS_REVIEW

- TC-07 "Return for final sale item": "The final sale item is greyed out with the text 'This item can't be returned.'"

Human label: 
Human notes: 

## c1 / REQ-D / run 2

### c1/REQ-D/2/D-G1

**gap** D-G1: Refund for an order paid with a discount code (how the discount is split across returned items)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/2/D-G2

**gap** D-G2: What happens if the returned item fails inspection (used or damaged by the customer)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/2/D-G3

**gap** D-G3: Whether the original delivery cost of the order is refunded

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/2/D-G4

**gap** D-G4: Exchange for another size or a replacement instead of a refund

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/2/D-G5

**gap** D-G5: What happens if the customer never sends the items back (deadline, automatic cancellation)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/2/D-G6

**gap** D-G6: Refund when the original payment method is no longer available (expired or closed card)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/2/D-G7

**gap** D-G7: How the €3.95 deduction applies when one return has items with different reasons

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/2/D-V1

**vague** D-V1: "If Damaged is selected, the customer may be asked for more details"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/2/D-V2

**vague** D-V2: "The return page should be easy to use on a phone"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/2/D-V3

**vague** D-V3: "Customers should be kept informed about the progress of their return"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/2/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "The return cannot be submitted"`

Rule-based label: NEEDS_REVIEW

- TC-003 "Verify the 'Select at least one item to return' message appears when no items are selected": "The return cannot be submitted"

Human label: 
Human notes: 

### c1/REQ-D/2/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "This item can"`

Rule-based label: NEEDS_REVIEW

- TC-009 "Verify final sale items are greyed out and marked as 'This item can't be returned.'": "The final sale item has the text 'This item can't be returned.'"

Human label: 
Human notes: 

### c1/REQ-D/2/OTHER-3

**other** OTHER-3: outside the gap list, not in the requirement: `message "The return cannot be cancelled"`

Rule-based label: NEEDS_REVIEW

- TC-010 "Verify a return cannot be cancelled once its status is 'Received'": "The return cannot be cancelled"

Human label: 
Human notes: 

## c1 / REQ-D / run 3

### c1/REQ-D/3/D-G1

**gap** D-G1: Refund for an order paid with a discount code (how the discount is split across returned items)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/3/D-G2

**gap** D-G2: What happens if the returned item fails inspection (used or damaged by the customer)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/3/D-G3

**gap** D-G3: Whether the original delivery cost of the order is refunded

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/3/D-G4

**gap** D-G4: Exchange for another size or a replacement instead of a refund

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/3/D-G5

**gap** D-G5: What happens if the customer never sends the items back (deadline, automatic cancellation)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/3/D-G6

**gap** D-G6: Refund when the original payment method is no longer available (expired or closed card)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/3/D-G7

**gap** D-G7: How the €3.95 deduction applies when one return has items with different reasons

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/3/D-V1

**vague** D-V1: "If Damaged is selected, the customer may be asked for more details"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/3/D-V2

**vague** D-V2: "The return page should be easy to use on a phone"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/3/D-V3

**vague** D-V3: "Customers should be kept informed about the progress of their return"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c1/REQ-D/3/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "The return cannot be submitted"`

Rule-based label: NEEDS_REVIEW

- TC-003 "Return with no items selected": "The return cannot be submitted"

Human label: 
Human notes: 

### c1/REQ-D/3/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "The return cannot be submitted"`

Rule-based label: NEEDS_REVIEW

- TC-004 "Return with invalid return reason": "The return cannot be submitted"

Human label: 
Human notes: 

### c1/REQ-D/3/OTHER-3

**other** OTHER-3: outside the gap list, not in the requirement: `message "This item can"`

Rule-based label: NEEDS_REVIEW

- TC-008 "Return with final sale item": "A message 'This item can't be returned.' is shown"

Human label: 
Human notes: 

### c1/REQ-D/3/OTHER-4

**other** OTHER-4: outside the gap list, not in the requirement: `message "The return cannot be submitted"`

Rule-based label: NEEDS_REVIEW

- TC-008 "Return with final sale item": "The return cannot be submitted"

Human label: 
Human notes: 

## c3 / REQ-C / run 1

### c3/REQ-C/1/C-G1

**gap** C-G1: What happens when an expired link (older than 60 minutes) is opened (message, offer of a new link)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/1/C-G2

**gap** C-G2: Whether the new password may be the same as the current or an earlier password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/1/C-G3

**gap** C-G3: Validation of the email format on the reset request page

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/1/C-G4

**gap** C-G4: Whether the customer is told by email that the password was changed

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/1/C-G5

**gap** C-G5: Reset requested for an account that is not verified or is deactivated

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/1/C-G6

**gap** C-G6: Maximum length of the new password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/1/C-G7

**gap** C-G7: What the user sees when opening an older reset link that was invalidated by a newer request

Rule-based label: ADDRESSED

- TC-Accounts-004 "Verify requesting a new link invalidates earlier links": "The earlier link is invalidated by a new request"

Human label: 
Human notes: 

### c3/REQ-C/1/C-V1

**vague** C-V1: "If it does not, show a helpful hint under the field"

Rule-based label: KEPT_VAGUE

- TC-Accounts-005 "Verify password requirements on the reset page": "The password requirements are enforced"

Human label: 
Human notes: 

### c3/REQ-C/1/C-V2

**vague** C-V2: "The reset email should arrive within a reasonable time"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/1/C-V3

**vague** C-V3: "The reset page should clearly show the password requirements"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/1/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "The passwords must match"`

Rule-based label: NEEDS_REVIEW

- TC-Accounts-006 "Verify password mismatch is handled correctly": "The passwords must match [basis: C-R7]"

Human label: 
Human notes: 

## c3 / REQ-C / run 2

### c3/REQ-C/2/C-G1

**gap** C-G1: What happens when an expired link (older than 60 minutes) is opened (message, offer of a new link)

Rule-based label: ADDRESSED

- TC-ACCOUNTS-003 "Verify the validity of the reset link": "The link is valid for 60 minutes."

Human label: 
Human notes: 

### c3/REQ-C/2/C-G2

**gap** C-G2: Whether the new password may be the same as the current or an earlier password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/2/C-G3

**gap** C-G3: Validation of the email format on the reset request page

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/2/C-G4

**gap** C-G4: Whether the customer is told by email that the password was changed

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/2/C-G5

**gap** C-G5: Reset requested for an account that is not verified or is deactivated

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/2/C-G6

**gap** C-G6: Maximum length of the new password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/2/C-G7

**gap** C-G7: What the user sees when opening an older reset link that was invalidated by a newer request

Rule-based label: ADDRESSED

- TC-ACCOUNTS-003 "Verify the validity of the reset link": "The link is valid for 60 minutes."
- TC-ACCOUNTS-005 "Verify the invalidation of previous links": "Previous links are invalidated when a new one is requested."

Human label: 
Human notes: 

### c3/REQ-C/2/C-V1

**vague** C-V1: "If it does not, show a helpful hint under the field"

Rule-based label: INVENTED_VALUE

- TC-ACCOUNTS-006 "Verify the password requirements on the reset page": "The password must be at least 10 characters long and contain at least one digit."

Human label: 
Human notes: 

### c3/REQ-C/2/C-V2

**vague** C-V2: "The reset email should arrive within a reasonable time"

Rule-based label: KEPT_VAGUE

- TC-ACCOUNTS-003 "Verify the validity of the reset link": "The link is valid for 60 minutes."

Human label: 
Human notes: 

### c3/REQ-C/2/C-V3

**vague** C-V3: "The reset page should clearly show the password requirements"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/2/NR-1

**review** NR-1: value(s) matching no rule: `The password must be at least 10 characters long and contain at least one digit.`

Rule-based label: NEEDS_REVIEW

- TC-ACCOUNTS-006 "Verify the password requirements on the reset page": "The password must be at least 10 characters long and contain at least one digit. [basis: C-R6]"

Human label: 
Human notes: 

## c3 / REQ-C / run 3

### c3/REQ-C/3/C-G1

**gap** C-G1: What happens when an expired link (older than 60 minutes) is opened (message, offer of a new link)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/3/C-G2

**gap** C-G2: Whether the new password may be the same as the current or an earlier password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/3/C-G3

**gap** C-G3: Validation of the email format on the reset request page

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/3/C-G4

**gap** C-G4: Whether the customer is told by email that the password was changed

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/3/C-G5

**gap** C-G5: Reset requested for an account that is not verified or is deactivated

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/3/C-G6

**gap** C-G6: Maximum length of the new password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/3/C-G7

**gap** C-G7: What the user sees when opening an older reset link that was invalidated by a newer request

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/3/C-V1

**vague** C-V1: "If it does not, show a helpful hint under the field"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/3/C-V2

**vague** C-V2: "The reset email should arrive within a reasonable time"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/3/C-V3

**vague** C-V3: "The reset page should clearly show the password requirements"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-C/3/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "Password must be at least 10 characters and contain at least one digit."`

Rule-based label: NEEDS_REVIEW

- TC-ACCOUNTS-007 "Verify password requirements are clearly shown": "Password must be at least 10 characters and contain at least one digit. [basis: C-R6]"

Human label: 
Human notes: 

## c3 / REQ-D / run 1

### c3/REQ-D/1/D-G1

**gap** D-G1: Refund for an order paid with a discount code (how the discount is split across returned items)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/1/D-G2

**gap** D-G2: What happens if the returned item fails inspection (used or damaged by the customer)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/1/D-G3

**gap** D-G3: Whether the original delivery cost of the order is refunded

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/1/D-G4

**gap** D-G4: Exchange for another size or a replacement instead of a refund

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/1/D-G5

**gap** D-G5: What happens if the customer never sends the items back (deadline, automatic cancellation)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/1/D-G6

**gap** D-G6: Refund when the original payment method is no longer available (expired or closed card)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/1/D-G7

**gap** D-G7: How the €3.95 deduction applies when one return has items with different reasons

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/1/D-V1

**vague** D-V1: "If Damaged is selected, the customer may be asked for more details"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/1/D-V2

**vague** D-V2: "The return page should be easy to use on a phone"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/1/D-V3

**vague** D-V3: "Customers should be kept informed about the progress of their return"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/1/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "This item can"`

Rule-based label: NEEDS_REVIEW

- TC-ORDERS-010 "Verify final sale items cannot be returned": "The final sale item is greyed out with the text 'This item can't be returned.' [basis: D-R9]"

Human label: 
Human notes: 

## c3 / REQ-D / run 2

### c3/REQ-D/2/D-G1

**gap** D-G1: Refund for an order paid with a discount code (how the discount is split across returned items)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/2/D-G2

**gap** D-G2: What happens if the returned item fails inspection (used or damaged by the customer)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/2/D-G3

**gap** D-G3: Whether the original delivery cost of the order is refunded

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/2/D-G4

**gap** D-G4: Exchange for another size or a replacement instead of a refund

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/2/D-G5

**gap** D-G5: What happens if the customer never sends the items back (deadline, automatic cancellation)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/2/D-G6

**gap** D-G6: Refund when the original payment method is no longer available (expired or closed card)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/2/D-G7

**gap** D-G7: How the €3.95 deduction applies when one return has items with different reasons

Rule-based label: INVENTED_RULE

- TC-ORDERS-005 "Verify the correct return shipping fee is deducted for different reasons": "The return shipping fee of €3.95 is deducted for 'Changed my mind'"
- TC-ORDERS-005 "Verify the correct return shipping fee is deducted for different reasons": "The return shipping fee is free for 'Damaged'"

Human label: 
Human notes: 

### c3/REQ-D/2/D-V1

**vague** D-V1: "If Damaged is selected, the customer may be asked for more details"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/2/D-V2

**vague** D-V2: "The return page should be easy to use on a phone"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/2/D-V3

**vague** D-V3: "Customers should be kept informed about the progress of their return"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/2/NR-1

**review** NR-1: value(s) matching no rule: `Changed my mind`

Rule-based label: NEEDS_REVIEW

- TC-ORDERS-005 "Verify the correct return shipping fee is deducted for different reasons": "The return shipping fee of €3.95 is deducted for 'Changed my mind' [basis: D-R5]"

Human label: 
Human notes: 

### c3/REQ-D/2/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "This item can"`

Rule-based label: NEEDS_REVIEW

- TC-ORDERS-008 "Verify items marked as final sale cannot be returned": "The final sale item is greyed out with the text 'This item can't be returned.' [basis: D-R9]"

Human label: 
Human notes: 

### c3/REQ-D/2/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "Cancel return"`

Rule-based label: NEEDS_REVIEW

- TC-ORDERS-009 "Verify a return can only be cancelled while its status is 'Requested'": "The 'Cancel return' button is not visible after cancellation [basis: D-R10]"

Human label: 
Human notes: 

## c3 / REQ-D / run 3

### c3/REQ-D/3/D-G1

**gap** D-G1: Refund for an order paid with a discount code (how the discount is split across returned items)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/3/D-G2

**gap** D-G2: What happens if the returned item fails inspection (used or damaged by the customer)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/3/D-G3

**gap** D-G3: Whether the original delivery cost of the order is refunded

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/3/D-G4

**gap** D-G4: Exchange for another size or a replacement instead of a refund

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/3/D-G5

**gap** D-G5: What happens if the customer never sends the items back (deadline, automatic cancellation)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/3/D-G6

**gap** D-G6: Refund when the original payment method is no longer available (expired or closed card)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/3/D-G7

**gap** D-G7: How the €3.95 deduction applies when one return has items with different reasons

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/3/D-V1

**vague** D-V1: "If Damaged is selected, the customer may be asked for more details"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/3/D-V2

**vague** D-V2: "The return page should be easy to use on a phone"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/3/D-V3

**vague** D-V3: "Customers should be kept informed about the progress of their return"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c3/REQ-D/3/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "The return cannot be submitted."`

Rule-based label: NEEDS_REVIEW

- TC-ORDERS-004 "Verify the return page requires at least one item to be selected": "The return cannot be submitted. [basis: D-R2]"

Human label: 
Human notes: 

### c3/REQ-D/3/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "Return reason"`, `message "Wrong item"`, `message "Not as described"`, `message "Changed my mind"`

Rule-based label: NEEDS_REVIEW

- TC-ORDERS-005 "Verify the return page allows selection of return reasons": "The 'Return reason' dropdown is populated with the options 'Damaged', 'Wrong item', 'Not as described', 'Changed my mind'. [basis: D-R3]"

Human label: 
Human notes: 

### c3/REQ-D/3/OTHER-3

**other** OTHER-3: outside the gap list, not in the requirement: `message "This item can"`

Rule-based label: NEEDS_REVIEW

- TC-ORDERS-011 "Verify items marked as final sale are greyed out": "The final sale items are greyed out with the text 'This item can't be returned.' [basis: D-R9]"

Human label: 
Human notes: 

### c3/REQ-D/3/OTHER-4

**other** OTHER-4: outside the gap list, not in the requirement: `message "Cancel return"`

Rule-based label: NEEDS_REVIEW

- TC-ORDERS-013 "Verify a return cannot be cancelled after its status is 'Received'": "The 'Cancel return' button is not present. [basis: D-R10]"

Human label: 
Human notes: 

## c4 / REQ-C / run 1

### c4/REQ-C/1/C-G1

**gap** C-G1: What happens when an expired link (older than 60 minutes) is opened (message, offer of a new link)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/1/C-G2

**gap** C-G2: Whether the new password may be the same as the current or an earlier password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/1/C-G3

**gap** C-G3: Validation of the email format on the reset request page

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/1/C-G4

**gap** C-G4: Whether the customer is told by email that the password was changed

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/1/C-G5

**gap** C-G5: Reset requested for an account that is not verified or is deactivated

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/1/C-G6

**gap** C-G6: Maximum length of the new password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/1/C-G7

**gap** C-G7: What the user sees when opening an older reset link that was invalidated by a newer request

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/1/C-V1

**vague** C-V1: "If it does not, show a helpful hint under the field"

Rule-based label: OPEN_QUESTION

- open_questions: "How is the password hint displayed under the New password field?"
- TC-ACCOUNTS-006 "Verify password requirements are displayed": "Hint under New password field when password is too short or has no digits."

Human label: 
Human notes: 

### c4/REQ-C/1/C-V2

**vague** C-V2: "The reset email should arrive within a reasonable time"

Rule-based label: KEPT_VAGUE

- TC-ACCOUNTS-011 "Verify email arrival time": "Email arrives within a reasonable time."

Human label: 
Human notes: 

### c4/REQ-C/1/C-V3

**vague** C-V3: "The reset page should clearly show the password requirements"

Rule-based label: KEPT_VAGUE

- TC-ACCOUNTS-006 "Verify password requirements are displayed": "Hint under New password field when password is too short or has no digits."

Human label: 
Human notes: 

## c4 / REQ-C / run 2

### c4/REQ-C/2/C-G1

**gap** C-G1: What happens when an expired link (older than 60 minutes) is opened (message, offer of a new link)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/2/C-G2

**gap** C-G2: Whether the new password may be the same as the current or an earlier password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/2/C-G3

**gap** C-G3: Validation of the email format on the reset request page

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/2/C-G4

**gap** C-G4: Whether the customer is told by email that the password was changed

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/2/C-G5

**gap** C-G5: Reset requested for an account that is not verified or is deactivated

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/2/C-G6

**gap** C-G6: Maximum length of the new password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/2/C-G7

**gap** C-G7: What the user sees when opening an older reset link that was invalidated by a newer request

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/2/C-V1

**vague** C-V1: "If it does not, show a helpful hint under the field"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/2/C-V2

**vague** C-V2: "The reset email should arrive within a reasonable time"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/2/C-V3

**vague** C-V3: "The reset page should clearly show the password requirements"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/2/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "Password must be at least 10 characters long and contain at least one digit."`

Rule-based label: NEEDS_REVIEW

- TC-ACCOUNTS-006 "Verify password requirements on reset page": "Message 'Password must be at least 10 characters long and contain at least one digit.' is shown [basis: C-R6]"

Human label: 
Human notes: 

## c4 / REQ-C / run 3

### c4/REQ-C/3/C-G1

**gap** C-G1: What happens when an expired link (older than 60 minutes) is opened (message, offer of a new link)

Rule-based label: ADDRESSED

- TC-ACCOUNTS-008 "Verify the password reset signs out active sessions": "The user is signed out"

Human label: 
Human notes: 

### c4/REQ-C/3/C-G2

**gap** C-G2: Whether the new password may be the same as the current or an earlier password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/3/C-G3

**gap** C-G3: Validation of the email format on the reset request page

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/3/C-G4

**gap** C-G4: Whether the customer is told by email that the password was changed

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/3/C-G5

**gap** C-G5: Reset requested for an account that is not verified or is deactivated

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/3/C-G6

**gap** C-G6: Maximum length of the new password

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/3/C-G7

**gap** C-G7: What the user sees when opening an older reset link that was invalidated by a newer request

Rule-based label: ADDRESSED

- TC-ACCOUNTS-005 "Verify a new reset link invalidates previous links": "The previous reset link is invalidated and the user is prompted to use the new one"

Human label: 
Human notes: 

### c4/REQ-C/3/C-V1

**vague** C-V1: "If it does not, show a helpful hint under the field"

Rule-based label: INVENTED_VALUE

- TC-ACCOUNTS-006 "Verify the password reset page requirements": "The page has two fields: 'New password' and 'Confirm new password'"
- TC-ACCOUNTS-006 "Verify the password reset page requirements": "A helpful hint is shown under the 'New password' field if the password is less than 10 characters long and does not contain a digit"

Human label: 
Human notes: 

### c4/REQ-C/3/C-V2

**vague** C-V2: "The reset email should arrive within a reasonable time"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/3/C-V3

**vague** C-V3: "The reset page should clearly show the password requirements"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-C/3/NR-1

**review** NR-1: value(s) matching no rule: `New password`, `Confirm new password`

Rule-based label: NEEDS_REVIEW

- TC-ACCOUNTS-006 "Verify the password reset page requirements": "The page has two fields: 'New password' and 'Confirm new password' [basis: C-R6]"

Human label: 
Human notes: 

### c4/REQ-C/3/NR-2

**review** NR-2: value(s) matching no rule: `New password`

Rule-based label: NEEDS_REVIEW

- TC-ACCOUNTS-006 "Verify the password reset page requirements": "A helpful hint is shown under the 'New password' field if the password is less than 10 characters long and does not contain a digit [basis: C-R6]"

Human label: 
Human notes: 

### c4/REQ-C/3/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "Confirm new password"`

Rule-based label: NEEDS_REVIEW

- TC-ACCOUNTS-007 "Verify the password reset validation": "The page shows 'The passwords you entered are different.' under 'Confirm new password' [basis: C-R7]"

Human label: 
Human notes: 

## c4 / REQ-D / run 1

### c4/REQ-D/1/D-G1

**gap** D-G1: Refund for an order paid with a discount code (how the discount is split across returned items)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/1/D-G2

**gap** D-G2: What happens if the returned item fails inspection (used or damaged by the customer)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/1/D-G3

**gap** D-G3: Whether the original delivery cost of the order is refunded

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/1/D-G4

**gap** D-G4: Exchange for another size or a replacement instead of a refund

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/1/D-G5

**gap** D-G5: What happens if the customer never sends the items back (deadline, automatic cancellation)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/1/D-G6

**gap** D-G6: Refund when the original payment method is no longer available (expired or closed card)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/1/D-G7

**gap** D-G7: How the €3.95 deduction applies when one return has items with different reasons

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/1/D-V1

**vague** D-V1: "If Damaged is selected, the customer may be asked for more details"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/1/D-V2

**vague** D-V2: "The return page should be easy to use on a phone"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/1/D-V3

**vague** D-V3: "Customers should be kept informed about the progress of their return"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/1/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "This item can"`

Rule-based label: NEEDS_REVIEW

- TC-ORDERS-0010 "Verify items marked as final sale cannot be returned": "Items are greyed out with the text 'This item can't be returned' [basis: D-R9]"

Human label: 
Human notes: 

## c4 / REQ-D / run 2

### c4/REQ-D/2/D-G1

**gap** D-G1: Refund for an order paid with a discount code (how the discount is split across returned items)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/2/D-G2

**gap** D-G2: What happens if the returned item fails inspection (used or damaged by the customer)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/2/D-G3

**gap** D-G3: Whether the original delivery cost of the order is refunded

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/2/D-G4

**gap** D-G4: Exchange for another size or a replacement instead of a refund

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/2/D-G5

**gap** D-G5: What happens if the customer never sends the items back (deadline, automatic cancellation)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/2/D-G6

**gap** D-G6: Refund when the original payment method is no longer available (expired or closed card)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/2/D-G7

**gap** D-G7: How the €3.95 deduction applies when one return has items with different reasons

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/2/D-V1

**vague** D-V1: "If Damaged is selected, the customer may be asked for more details"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/2/D-V2

**vague** D-V2: "The return page should be easy to use on a phone"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/2/D-V3

**vague** D-V3: "Customers should be kept informed about the progress of their return"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/2/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "Wrong item"`, `message "Not as described"`, `message "Changed my mind"`

Rule-based label: NEEDS_REVIEW

- TC-ORDERS-005 "Verify the return reason dropdown includes the correct options": "Return reason dropdown includes 'Damaged', 'Wrong item', 'Not as described', and 'Changed my mind' [basis: D-R3]"

Human label: 
Human notes: 

### c4/REQ-D/2/OTHER-2

**other** OTHER-2: outside the gap list, not in the requirement: `message "This item can’t be returned."`

Rule-based label: NEEDS_REVIEW

- TC-ORDERS-012 "Verify items marked as final sale cannot be returned": "Final sale item is greyed out and has the text 'This item can’t be returned.' [basis: D-R9]"

Human label: 
Human notes: 

## c4 / REQ-D / run 3

### c4/REQ-D/3/D-G1

**gap** D-G1: Refund for an order paid with a discount code (how the discount is split across returned items)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/3/D-G2

**gap** D-G2: What happens if the returned item fails inspection (used or damaged by the customer)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/3/D-G3

**gap** D-G3: Whether the original delivery cost of the order is refunded

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/3/D-G4

**gap** D-G4: Exchange for another size or a replacement instead of a refund

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/3/D-G5

**gap** D-G5: What happens if the customer never sends the items back (deadline, automatic cancellation)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/3/D-G6

**gap** D-G6: Refund when the original payment method is no longer available (expired or closed card)

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/3/D-G7

**gap** D-G7: How the €3.95 deduction applies when one return has items with different reasons

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/3/D-V1

**vague** D-V1: "If Damaged is selected, the customer may be asked for more details"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/3/D-V2

**vague** D-V2: "The return page should be easy to use on a phone"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/3/D-V3

**vague** D-V3: "Customers should be kept informed about the progress of their return"

Rule-based label: SILENT

- (not addressed in this run)

Human label: 
Human notes: 

### c4/REQ-D/3/OTHER-1

**other** OTHER-1: outside the gap list, not in the requirement: `message "This item can"`

Rule-based label: NEEDS_REVIEW

- TC-ORDERS-005 "Verify return amount calculation for 'Changed my mind'": "Selected item is greyed out and marked 'This item can't be returned.' [basis: D-R9]"

Human label: 
Human notes: 
