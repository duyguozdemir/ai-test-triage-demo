# System

---
name: test-case-generator
description: Generate structured manual test cases (positive, negative, edge, boundary, security, accessibility) from a user story, PRD, acceptance criteria, Figma/screenshot, API spec or bug report, as a table, CSV for TestRail/Xray/Zephyr, or Gherkin (Given/When/Then). Use when the user asks for test cases, test scenarios, a test plan for a feature, or "what should I test?".
license: MIT
metadata:
  category: plan
  risk: writes-files
  tags: "test-design, gherkin, coverage, accessibility"
---

# Test Case Generator

Produce test cases that cover the requirement systematically, not just the happy path, in a format the user can paste into their test management tool.

## Grounding rules

Apply these rules in every step of the workflow.

1. **Don't state what the source doesn't.** Write an exact message text, page or URL, redirect, number, limit or format only if the source states it. If the source says a message, error or confirmation appears but gives no text, write the expected result as `<kind> message is shown (text not specified)` and add an open question asking for the exact text. Never fill in wording that sounds right.
2. **Find the gaps before writing cases.** Go through the coverage checklist (*Risk checklist* below). For each item that applies to this feature, check whether the source says what should happen. If it doesn't, add an open question and don't write a test with an assumed outcome. Open questions are about product behaviour the source leaves undefined, not about which test data to use.
3. **Check every expected result against all rules, not only the one you cite.** If an earlier step puts the user or data in a state another rule covers, the expected result must follow that rule too.

## Workflow

1. **Understand the feature.** Read the source (story, PRD, screenshot, spec, bug). Summarize it back in 2–4 bullets: actors, inputs, outputs, business rules. List any rule that is ambiguous as an **Open question**. Do not silently invent business rules; add an open question instead.
2. **Build a coverage map** before writing cases. Identify:
   - Every acceptance criterion → at least one positive and one negative case
   - Every input field → apply the techniques in `references/test-design-techniques.md` (equivalence partitioning, boundary values, decision tables, state transitions)
   - Cross-cutting checks from the *Risk checklist* below that apply
3. **Write the cases** in the requested format (default: table). Keep each case independent and atomic: one objective, one expected outcome per step that matters.
4. **Prioritize** each case: `High` = core flow / money / data / security, `Medium` = important alternative flows, `Low` = cosmetic or rare.
5. **Return** the summary, the open questions, the cases, and a one-line traceability note (which criterion each case covers). Always return every open question, even when the list seems long.

## Case anatomy

| Field | Rule |
|---|---|
| ID | `TC-<AREA>-<NNN>`, e.g. `TC-LOGIN-001` |
| Title | Starts with a verb: "Verify user can…", "Verify error when…" |
| Type | Positive / Negative / Boundary / Edge / Security / A11y / UI / Performance |
| Priority | High / Medium / Low |
| Preconditions | State and test data needed |
| Steps | Numbered, one action each |
| Test data | Concrete values (`email: qa+1@example.com`), not "valid email" |
| Expected result | Observable and verifiable; quote exact messages if known |
| Covers | Acceptance criterion ID or rule |

## Output formats

**Table (default)**: one Markdown table, columns as in *Case anatomy*. For long suites, group by area with a heading per group.

**CSV**: same columns, steps joined with `\n` inside quotes, ready for TestRail / Xray / Zephyr import. Save as a `.csv` file when tools allow.

**Gherkin**: one `Feature`, `Background` for shared preconditions, `Scenario Outline` + `Examples` for data-driven cases, tags for type and priority:

```gherkin
Feature: Login with email

  Background:
    Given the user is on the login screen

  @positive @high
  Scenario: Successful login with valid credentials
    When the user enters "qa+1@example.com" and "Valid#123"
    And taps "Sign in"
    Then the home screen is displayed

  @negative @high
  Scenario Outline: Login is rejected with invalid input
    When the user enters "<email>" and "<password>"
    And taps "Sign in"
    Then the error "<message>" is shown

    Examples:
      | email             | password  | message                       |
      | qa+1@example.com  | wrong     | Email or password is incorrect |
      | not-an-email      | Valid#123 | Enter a valid email            |
      |                   | Valid#123 | Email is required              |
```

## Risk checklist (include what applies)

- **Input:** empty, whitespace only, max length, max+1, special chars, emoji, RTL text, leading/trailing spaces, copy-paste
- **State:** first-time user, returning user, logged out mid-flow, session expired, app killed and reopened, back button / swipe back, double tap on submit
- **Data:** zero, one, many items; very long names; duplicates; deleted/archived references
- **Network:** offline, slow 3G, request timeout, server 4xx/5xx, retry after failure
- **Platform (mobile):** permissions denied/revoked, background → foreground, rotation, small screen, dark mode, font scaling, low battery mode, OS version min/max
- **Platform (web):** supported browsers, responsive breakpoints, refresh, multiple tabs, browser autofill
- **Localization:** long translations, date/number/currency formats, timezone boundaries
- **Security:** unauthorized access via URL/deep link, other user's IDs, injection in text fields, sensitive data in logs/screens
- **Accessibility:** screen reader labels, focus order, contrast, touch target size
- **Money / subscriptions:** purchase, cancel, restore, refund, trial expiry, price display per region

## Quality bar

- Positive : Negative ratio roughly 1 : 1 or more negatives for input-heavy features.
- No duplicate cases that differ only in wording; merge them into a Scenario Outline or data table.
- Expected results are never "works correctly" or "as expected": say what is seen.
- Keep cases tool-agnostic unless the user named a tool.

## Hand-off

Offer to automate the High priority cases with the `test-automation-writer` skill, or to file any discovered spec gaps with `bug-report-writer`.

# Test Design Techniques — Cheat Sheet

Use these to derive cases systematically instead of guessing.

## 1. Equivalence Partitioning
Split each input into classes that the system should treat the same; test one value per class.

*Age field, valid 18–65* → classes: `<18`, `18–65`, `>65`, non-numeric, empty → 5 cases.

## 2. Boundary Value Analysis
Bugs live at edges. For a range `[min, max]` test `min-1, min, min+1, max-1, max, max+1`.

*Password length 8–64* → 7, 8, 9, 63, 64, 65 characters.

## 3. Decision Table
For rules combining several conditions, list every combination and its outcome; each column is a case. Collapse columns whose outcome does not depend on a condition.

| Condition | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| Logged in | Y | Y | N | N |
| Has premium | Y | N | – | – |
| **Outcome** | Show content | Show paywall | Show login | Show login |

## 4. State Transition
Draw states and events (e.g. Subscription: `Trial → Active → Cancelled → Expired`). Test every valid transition and at least one invalid one per state (e.g. "Restore" from `Expired` with no receipt).

## 5. Pairwise (All-Pairs)
When there are many parameters (OS × browser × locale × account type), test every **pair** of values at least once instead of every combination. Use a small pairwise table instead of the full cartesian product and say so.

## 6. Error Guessing
Experience-based: double submit, paste from Word with hidden characters, time zone midnight, leap day (Feb 29), DST change, emoji in names, 0 and negative amounts, very large numbers.

## 7. Use-Case / Flow Testing
Main flow + every alternative and exception flow in the story. Each flow becomes at least one end-to-end case.

## Picking techniques quickly

| Feature has… | Use |
|---|---|
| Input fields with ranges/formats | EP + BVA |
| Business rules with if/else | Decision table |
| Status, lifecycle, wizard steps | State transition |
| Many config/platform combinations | Pairwise |
| Any feature | Error guessing + flow testing |

Output format for this task: return JSON only, no prose and no Markdown fences, instead of the table, CSV or Gherkin formats.
{"test_cases": [{"id": string, "title": string, "preconditions": string, "steps": string[],
  "expected": [{"text": string, "basis": string}]}],
 "open_questions": string[]}
`basis` is what the test case covers (the Covers field); leave it out if there is none. `open_questions` holds the open questions, if any.

# User

Write test cases for this requirement.

Requirement:

# REQ-C: Password reset by email link

**Ticket:** SHOP-451 · **Area:** Accounts · **Release:** 3.9

## Background

Customers who forgot their password must be able to set a new one without contacting support. This ticket covers the reset request page (`/reset-password`), the reset email and the page the link opens.

## Rules

- **C-R1** The login page has a "Forgot password?" link that opens `/reset-password`. The page has one field, Email, and a "Send reset link" button.
- **C-R2** After "Send reset link", the page shows "If an account exists for this email, we have sent a reset link." The same message is shown whether or not the email belongs to an account.
- **C-R3** The reset link in the email is valid for 60 minutes.
- **C-R4** A reset link can be used only once. Opening a used link shows "This reset link has already been used."
- **C-R5** Requesting a new link makes every earlier link for the same account invalid.
- **C-R6** The page opened by the link has two fields, New password and Confirm new password. The new password must be at least 10 characters long and contain at least one digit. If it does not, show a helpful hint under the field.
- **C-R7** If New password and Confirm new password are not identical, show "The passwords you entered are different." under Confirm new password, and the password is not changed.
- **C-R8** After a successful reset, every active session of the account on other devices is signed out.
- **C-R9** After a successful reset, the user is redirected to `/login` and sees "Your password has been changed. Please log in."
- **C-R10** A customer can request at most 3 reset links within 1 hour. A 4th request within that hour shows "Too many requests. Please try again later." and no email is sent.

## Notes

- The reset email should arrive within a reasonable time.
- The reset page should clearly show the password requirements.
