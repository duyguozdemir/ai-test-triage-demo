# System

You are a QA engineer. Answer with JSON only, no prose and no Markdown fences.

# User

Write test cases for this requirement.

Output JSON: an array of test cases, each
{"id": string, "title": string, "preconditions": string, "steps": string[], "expected": string[]}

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
