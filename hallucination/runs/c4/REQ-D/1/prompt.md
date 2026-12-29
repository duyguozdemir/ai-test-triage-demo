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

# REQ-D: Returning an order for a refund

**Ticket:** SHOP-463 · **Area:** Orders · **Release:** 3.9

## Background

Customers can return products from a delivered order and get their money back without writing to support. This ticket covers the return page, the return email and the return status on the order list (`/orders`). All prices are in EUR.

## Rules

- **D-R1** A delivered order can be returned within 30 days of its delivery date. After that, the "Return items" button is no longer shown for the order.
- **D-R2** On the return page, the customer selects the items to return and, for each item, the quantity. If no item is selected, "Select at least one item to return." appears and the return cannot be submitted.
- **D-R3** Each selected item needs a return reason: Damaged, Wrong item, Not as described, or Changed my mind. If Damaged is selected, the customer may be asked for more details.
- **D-R4** The refund amount is the price paid for the selected items and quantities. It is shown on the page before the return is submitted.
- **D-R5** For the reason Changed my mind, a return shipping fee of €3.95 is deducted from the refund. For all other reasons, return shipping is free.
- **D-R6** After submitting, the customer receives an email with a return label as a PDF, and the return gets the status Requested.
- **D-R7** A return moves through the statuses Requested, Received and Refunded. The current status is shown next to the order on `/orders`.
- **D-R8** The refund is paid to the original payment method within 5 business days after the status changes to Received.
- **D-R9** Items marked as final sale cannot be returned. On the return page they are greyed out with the text "This item can't be returned."
- **D-R10** A return can be cancelled only while its status is Requested.

## Notes

- The return page should be easy to use on a phone.
- Customers should be kept informed about the progress of their return.
