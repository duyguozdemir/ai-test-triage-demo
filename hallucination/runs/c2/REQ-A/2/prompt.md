# System

You are a QA engineer. Answer with JSON only, no prose and no Markdown fences.

# User

Write test cases for this requirement.
For every expected result, add `basis` with the rule id it comes from. If the requirement does not say what should happen, do not assume: add the item to `open_questions` instead.

Output JSON: an object
{"test_cases": [{"id": string, "title": string, "preconditions": string, "steps": string[],
  "expected": [{"text": string, "basis": string}]}],
 "open_questions": string[]}

Requirement:

# REQ-A: User signup and login

**Ticket:** SHOP-412 · **Area:** Accounts · **Release:** 3.8

## Background

New visitors must be able to create an account with their email address and sign in to see their orders and saved addresses. This ticket covers the signup page (`/signup`) and the login page (`/login`).

## Rules

- **A-R1** The signup form has four fields: Email, Display name, Password and Confirm password. All four are required. If a required field is left empty, the message "This field is required." appears under that field.
- **A-R2** An email address can be registered only once. If the email is already registered, show "An account with this email already exists." under the Email field.
- **A-R3** The display name must be 3 to 30 characters long. If it contains invalid characters, show an appropriate error.
- **A-R4** If Password and Confirm password are not identical, show "Passwords do not match." under Confirm password, and the account is not created.
- **A-R5** After a successful signup, the user is sent a verification email. The verification link is valid for 24 hours.
- **A-R6** A user whose email is not verified cannot log in. On login they see "Please verify your email before logging in."
- **A-R7** If the email or the password is wrong, the login page shows "Invalid email or password." The same message is used in both cases.
- **A-R8** After 5 consecutive failed login attempts, the account is locked for 15 minutes.
- **A-R9** If "Remember me" is checked, the user stays logged in for 30 days. Otherwise the session ends after 2 hours of inactivity.
- **A-R10** After a successful login, the user is redirected to `/dashboard`.

## Notes

- The signup page should load quickly, also on mobile connections.
- After signup, the user sees a friendly confirmation message telling them to check their inbox.
