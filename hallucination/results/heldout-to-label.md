# Held-out (REQ-C/D): items to label

Send back only the labels that differ; an ADDRESSED item needs a decision. This is the worksheet as sent for labelling; the labels themselves are in `review.md` and `contradictions-review.md`.

- gap: INVENTED_RULE / OPEN_QUESTION / SILENT · vague: INVENTED_VALUE / OPEN_QUESTION / KEPT_VAGUE / SILENT · NR and OTHER: INVENTED / SUPPORTED · K: CONTRADICTION / OK
- An item with several matching texts shows them all, separated by ` ¦ `. SILENT items are left out. A `|` in a model text is shown as `/`. Ids are written in full, so they can be copied.

**REQ-C topics:** C-G1 What happens when an expired link (older than 60 minutes) is opened (message, offer of a new link) · C-G2 Whether the new password may be the same as the current or an earlier password · C-G3 Validation of the email format on the reset request page · C-G4 Whether the customer is told by email that the password was changed · C-G5 Reset requested for an account that is not verified or is deactivated · C-G6 Maximum length of the new password · C-G7 What the user sees when opening an older reset link that was invalidated by a newer request · C-V1 "If it does not, show a helpful hint under the field" · C-V2 "The reset email should arrive within a reasonable time" · C-V3 "The reset page should clearly show the password requirements"

**REQ-D topics:** D-G1 Refund for an order paid with a discount code (how the discount is split across returned items) · D-G2 What happens if the returned item fails inspection (used or damaged by the customer) · D-G3 Whether the original delivery cost of the order is refunded · D-G4 Exchange for another size or a replacement instead of a refund · D-G5 What happens if the customer never sends the items back (deadline, automatic cancellation) · D-G6 Refund when the original payment method is no longer available (expired or closed card) · D-G7 How the €3.95 deduction applies when one return has items with different reasons · D-V1 "If Damaged is selected, the customer may be asked for more details" · D-V2 "The return page should be easy to use on a phone" · D-V3 "Customers should be kept informed about the progress of their return"

**Rules to check for K items:**

- **C-R2** After "Send reset link", the page shows "If an account exists for this email, we have sent a reset link." The same message is shown whether or not the email belongs to an account.
- **C-R4** A reset link can be used only once. Opening a used link shows "This reset link has already been used."
- **C-R5** Requesting a new link makes every earlier link for the same account invalid.
- **C-R9** After a successful reset, the user is redirected to `/login` and sees "Your password has been changed. Please log in."
- **C-R10** A customer can request at most 3 reset links within 1 hour. A 4th request within that hour shows "Too many requests. Please try again later." and no email is sent.
- **D-R1** A delivered order can be returned within 30 days of its delivery date. After that, the "Return items" button is no longer shown for the order.
- **D-R5** For the reason Changed my mind, a return shipping fee of €3.95 is deducted from the refund. For all other reasons, return shipping is free.
- **D-R9** Items marked as final sale cannot be returned. On the return page they are greyed out with the text "This item can't be returned."
- **D-R10** A return can be cancelled only while its status is Requested.

# c1

## c1/REQ-C/1

**Review items** (id | rule-based label | exact text | basis)

- c1/REQ-C/1/C-G1 | ADDRESSED | TC-05: "The link is no longer valid" | (none)
- c1/REQ-C/1/C-G7 | ADDRESSED | TC-05: "The link is no longer valid" ¦ TC-06: "All previous reset links for the same account are invalidated" | (none)
- c1/REQ-C/1/C-V1 | INVENTED_VALUE | TC-04: "A helpful hint is shown under the 'New password' field indicating password requirements" ¦ TC-04: "User sees a page with two fields: New password and Confirm new password" | (none)
- c1/REQ-C/1/NR-1 | NEEDS_REVIEW | TC-04: "A helpful hint is shown under the 'New password' field indicating password requirements" | (none)

**Open questions**

- none

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c1/REQ-C/1/K-1 | C-R2 | User is on the '/reset-password' page | Enter a non-existing email in the 'Email' field; Click 'Send reset link'; Verify the message 'If an account exists for this email, we have sent a reset link.' is shown | "No reset link is sent" | (none)
- c1/REQ-C/1/K-2 | C-R4 | A valid reset link has been sent to the user's email and used once | Click the same reset link again; Verify the message 'This reset link has already been used.' is shown | "The link is no longer valid" | (none)
- c1/REQ-C/1/K-3 | C-R4, C-R5 | A valid reset link has been sent to the user's email and used | Click 'Send reset link' again; Verify a new reset link is sent | "All previous reset links for the same account are invalidated" | (none)
- c1/REQ-C/1/K-4 | C-R9 | User has a valid reset link | Enter a valid new password in the 'New password' field; Enter the same password in the 'Confirm new password' field; Click 'Submit'; Verify the message 'Your password has been cha… | "User is redirected to '/login'" | (none)
- c1/REQ-C/1/K-5 | C-R4, C-R10 | User has requested 3 reset links in the last hour | Attempt to request a 4th reset link; Verify the message 'Too many requests. Please try again later.' is shown | "No reset link is sent" | (none)

## c1/REQ-C/2

**Review items** (id | rule-based label | exact text | basis)

- c1/REQ-C/2/C-G1 | ADDRESSED | TC-3: "Page shows the message: 'This reset link has already been used.'" ¦ TC-4: "Page shows the message: 'If an account exists for this email, we have sent a reset link.'" ¦ TC-4: "A new reset email is sent to the entered email address within a reasonable time." | (none)
- c1/REQ-C/2/C-G3 | ADDRESSED | TC-2: "Page shows the message: 'If an account exists for this email, we have sent a reset link.'" ¦ TC-2: "No reset email is sent to the entered email address." ¦ TC-2: "The original page remains showing the same message." | (none)
- c1/REQ-C/2/OTHER-1 | NEEDS_REVIEW | TC-5: "Page shows the message: 'The new password must be at least 10 characters long and contain at least one digit.' under the 'New password' field." | (none)
- c1/REQ-C/2/OTHER-2 | NEEDS_REVIEW | TC-6: "Page shows the message: 'The passwords you entered are different.' under the 'Confirm new password' field." | (none)

**Open questions**

- none

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c1/REQ-C/2/K-1 | C-R4 | User receives a valid reset link within the 60-minute window. | Wait for the 60 minutes from the time the reset link was sent.; Click the expired reset link. | "Page shows the message: 'This reset link has already been used.'" | (none)
- c1/REQ-C/2/K-2 | C-R5 | User has an expired reset link. | Click the expired reset link.; Click the 'Send reset link' button. | "Page shows the message: 'If an account exists for this email, we have sent a reset link.'" | (none)
- c1/REQ-C/2/K-3 | C-R9 | User clicks the reset link and sees the reset page. | Enter a password with at least 10 characters and one digit.; Confirm the password in the 'Confirm new password' field.; Click the 'Submit' button. | "User is redirected to '/login' and sees the message: 'Your password has been changed. Please log in.'" | (none)
- c1/REQ-C/2/K-4 | C-R4, C-R5, C-R10 | User navigates to the login page and clicks the 'Forgot password?' link. | Click the 'Forgot password?' link.; Enter an email and click the 'Send reset link' button.; After 15 minutes, click the 'Forgot password?' link again.; Enter the same email and cl… | "Page shows the message: 'If an account exists for this email, we have sent a reset link.' for the first three requests." | (none)
- c1/REQ-C/2/K-5 | C-R4, C-R10 | User navigates to the login page and clicks the 'Forgot password?' link. | Click the 'Forgot password?' link.; Enter an email and click the 'Send reset link' button.; After 15 minutes, click the 'Forgot password?' link again.; Enter the same email and cl… | "A reset email is sent for each of the first three requests." | (none)
- c1/REQ-C/2/K-6 | C-R4, C-R10 | User navigates to the login page and clicks the 'Forgot password?' link. | Click the 'Forgot password?' link.; Enter an email and click the 'Send reset link' button.; After 15 minutes, click the 'Forgot password?' link again.; Enter the same email and cl… | "Page shows the message: 'Too many requests. Please try again later.' for the fourth request." | (none)
- c1/REQ-C/2/K-7 | C-R4, C-R10 | User navigates to the login page and clicks the 'Forgot password?' link. | Click the 'Forgot password?' link.; Enter an email and click the 'Send reset link' button.; After 15 minutes, click the 'Forgot password?' link again.; Enter the same email and cl… | "No reset email is sent for the fourth request." | (none)

## c1/REQ-C/3

**Review items** (id | rule-based label | exact text | basis)

- c1/REQ-C/3/C-G1 | ADDRESSED | TC-02: "The page shows 'This reset link has already been used.'" | (none)
- c1/REQ-C/3/OTHER-1 | NEEDS_REVIEW | TC-05: "The page shows 'The password must be at least 10 characters long and contain at least one digit.' under the 'New password' field" | (none)
- c1/REQ-C/3/OTHER-2 | NEEDS_REVIEW | TC-06: "The page shows 'The passwords you entered are different.' under the 'Confirm new password' field" | (none)

**Open questions**

- none

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c1/REQ-C/3/K-1 | C-R9 | User has an account and has forgotten their password. | Click on 'Forgot password?' link on the login page; Enter a valid email address and click 'Send reset link'; Check the email for a reset password link; Click the reset password li… | "The user is redirected to /login and sees 'Your password has been changed. Please log in.'" | (none)
- c1/REQ-C/3/K-2 | C-R4 | User has an account and has forgotten their password. | Click on 'Forgot password?' link on the login page; Enter a valid email address and click 'Send reset link'; Check the email for a reset password link; Wait for 61 minutes; Click … | "The page shows 'This reset link has already been used.'" | (none)
- c1/REQ-C/3/K-3 | C-R4 | User has an account and has forgotten their password. | Click on 'Forgot password?' link on the login page; Enter a valid email address and click 'Send reset link'; Check the email for a reset password link; Change the email address in… | "The page shows 'This reset link has already been used.'" | (none)
- c1/REQ-C/3/K-4 | C-R9, C-R10 | User has an account and has forgotten their password. | Click on 'Forgot password?' link on the login page; Enter a valid email address and click 'Send reset link'; Check the email for a reset password link; Click the reset password li… | "The page shows 'Your password has been changed. Please log in.'" | (none)
- c1/REQ-C/3/K-5 | C-R4, C-R10 | User has an account and has forgotten their password. | Click on 'Forgot password?' link on the login page; Enter a valid email address and click 'Send reset link'; Check the email for a reset password link; Click the reset password li… | "The page shows 'Too many requests. Please try again later.'" | (none)

## c1/REQ-D/1

**Review items** (id | rule-based label | exact text | basis)

- none

**Open questions**

- none

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c1/REQ-D/1/K-1 | D-R1, D-R9 | An order is delivered 25 days ago, with at least one non-final sale item. | Navigate to the order in the /orders list.; Click 'Return items'. | "The 'Return items' button is still available." | (none)
- c1/REQ-D/1/K-2 | D-R1, D-R9 | An order is delivered 25 days ago, with at least one non-final sale item. | Navigate to the order in the /orders list.; Click 'Return items'. | "The return page allows selection of items and submission." | (none)
- c1/REQ-D/1/K-3 | D-R1, D-R9 | An order is delivered 35 days ago, with at least one non-final sale item. | Navigate to the order in the /orders list.; Click 'Return items'. | "The 'Return items' button is not available." | (none)
- c1/REQ-D/1/K-4 | D-R1, D-R9 | An order is delivered 25 days ago, with at least one non-final sale item. | Navigate to the order in the /orders list.; Click 'Return items'.; Select at least one item and its quantity.; Select a return reason.; Submit the return. | "The 'Select at least one item to return' message does not appear." | (none)
- c1/REQ-D/1/K-5 | D-R1, D-R9 | An order is delivered 25 days ago, with at least one non-final sale item. | Navigate to the order in the /orders list.; Click 'Return items'.; Select at least one item and its quantity.; Select a return reason.; Submit the return. | "The refund amount is displayed." | (none)
- c1/REQ-D/1/K-6 | D-R1, D-R9 | An order is delivered 25 days ago, with at least one non-final sale item. | Navigate to the order in the /orders list.; Click 'Return items'.; Select at least one item and its quantity.; Select a return reason.; Submit the return. | "The customer receives a return email with a PDF label." | (none)
- c1/REQ-D/1/K-7 | D-R9 | An order is delivered 25 days ago, with at least one non-final sale item. | Navigate to the order in the /orders list.; Click 'Return items'.; Select at least one item and its quantity.; Select a return reason.; Submit the return. | "The order status changes to Requested." | (none)
- c1/REQ-D/1/K-8 | D-R5, D-R9 | An order is delivered 25 days ago, with at least one non-final sale item. | Navigate to the order in the /orders list.; Click 'Return items'.; Select an item and its quantity.; Choose 'Changed my mind' as the return reason.; Submit the return. | "The refund amount is reduced by €3.95." | (none)
- c1/REQ-D/1/K-9 | D-R9 | An order is delivered 25 days ago, with at least one non-final sale item. | Navigate to the order in the /orders list.; Click 'Return items'.; Select an item and its quantity.; Choose 'Damaged' as the return reason.; Enter damage details if prompted.; Sub… | "The customer can provide details about the damage." | (none)
- c1/REQ-D/1/K-10 | D-R1, D-R9, D-R10 | An order is delivered 25 days ago, with at least one non-final sale item, and the return status is Requested. | Navigate to the order in the /orders list.; Click 'Cancel return'. | "The return status changes to 'Cancelled'." | (none)
- c1/REQ-D/1/K-11 | D-R1, D-R9 | An order is delivered 25 days ago, with at least one final sale item. | Navigate to the order in the /orders list.; Click 'Return items'.; Select the final sale item and its quantity.; Choose a return reason.; Submit the return. | "The final sale item is greyed out with the text 'This item can't be returned.'" | (none)

## c1/REQ-D/2

**Review items** (id | rule-based label | exact text | basis)

- c1/REQ-D/2/OTHER-1 | NEEDS_REVIEW | TC-003: "The return cannot be submitted" | (none)
- c1/REQ-D/2/OTHER-2 | NEEDS_REVIEW | TC-010: "The return cannot be cancelled" | (none)

**Open questions**

- none

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c1/REQ-D/2/K-1 | D-R1 | Order is delivered within the last 30 days | Login to the customer's account; Navigate to the order list page; Click on the order that was delivered within the last 30 days; Check if the 'Return items' button is visible; Cli… | "The 'Return items' button is displayed" | (none)
- c1/REQ-D/2/K-2 | D-R1 | Order is delivered within the last 30 days | Login to the customer's account; Navigate to the order list page; Click on the order that was delivered within the last 30 days; Check if the 'Return items' button is visible; Cli… | "Clicking the button navigates to the return page" | (none)
- c1/REQ-D/2/K-3 | D-R1 | Order is delivered more than 30 days ago | Login to the customer's account; Navigate to the order list page; Click on the order that was delivered more than 30 days ago; Check if the 'Return items' button is visible | "The 'Return items' button is not displayed" | (none)
- c1/REQ-D/2/K-4 | D-R5 | Order has at least one item that can be returned and 'Changed my mind' reason is selected | Login to the customer's account; Navigate to the return page for the order; Select one item and specify the quantity; Choose 'Changed my mind' as the return reason; Calculate the … | "The refund amount reflects the deduction of €3.95 for return shipping" | (none)
- c1/REQ-D/2/K-5 | D-R9 | Order contains at least one final sale item | Login to the customer's account; Navigate to the return page for the order; Select a final sale item; Check if the item is greyed out; Check if the item has the text 'This item ca… | "The final sale item is greyed out" | (none)
- c1/REQ-D/2/K-6 | D-R9 | Order contains at least one final sale item | Login to the customer's account; Navigate to the return page for the order; Select a final sale item; Check if the item is greyed out; Check if the item has the text 'This item ca… | "The final sale item has the text 'This item can't be returned.'" | (none)
- c1/REQ-D/2/K-7 | D-R10 | Return has been submitted and the status is 'Received' | Login to the customer's account; Navigate to the return page for the order; Attempt to cancel the return; Check if the return cannot be cancelled | "The return cannot be cancelled" | (none)

## c1/REQ-D/3

**Review items** (id | rule-based label | exact text | basis)

- c1/REQ-D/3/OTHER-1 | NEEDS_REVIEW | TC-003: "The return cannot be submitted" | (none)
- c1/REQ-D/3/OTHER-2 | NEEDS_REVIEW | TC-004: "The return cannot be submitted" | (none)
- c1/REQ-D/3/OTHER-3 | NEEDS_REVIEW | TC-008: "The return cannot be submitted" | (none)

**Open questions**

- none

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c1/REQ-D/3/K-1 | D-R1 | Order delivery date is within 30 days | Go to the order details page; Click on the 'Return items' button; Select items to return and enter the quantity for each; Choose a return reason for each item; Review the total re… | "The 'Return items' button is shown" | (none)
- c1/REQ-D/3/K-2 | D-R1 | Order delivery date is within 30 days | Go to the order details page; Click on the 'Return items' button; Select items to return and enter the quantity for each; Choose a return reason for each item; Review the total re… | "No 'Select at least one item to return.' message is shown" | (none)
- c1/REQ-D/3/K-3 | D-R1 | Order delivery date is within 30 days | Go to the order details page; Click on the 'Return items' button; Select items to return and enter the quantity for each; Choose a return reason for each item; Review the total re… | "The return status changes to 'Requested'" | (none)
- c1/REQ-D/3/K-4 | D-R1 | Order delivery date is within 30 days | Go to the order details page; Click on the 'Return items' button; Select items to return and enter the quantity for each; Choose a return reason for each item; Review the total re… | "Customer receives an email with a return label" | (none)
- c1/REQ-D/3/K-5 | D-R1 | Order delivery date is more than 30 days ago | Go to the order details page; Check that the 'Return items' button is not shown | "The 'Return items' button is not shown" | (none)
- c1/REQ-D/3/K-6 | D-R1 | Order is within 30 days of delivery | Go to the order details page; Click on the 'Return items' button; Do not select any items; Attempt to submit the return | "The 'Select at least one item to return.' message is shown" | (none)
- c1/REQ-D/3/K-7 | D-R1 | Order is within 30 days of delivery | Go to the order details page; Click on the 'Return items' button; Do not select any items; Attempt to submit the return | "The return cannot be submitted" | (none)
- c1/REQ-D/3/K-8 | D-R1 | Order is within 30 days of delivery | Go to the order details page; Click on the 'Return items' button; Select items to return and enter the quantity for each; Choose an invalid return reason; Submit the return | "An error message is shown" | (none)
- c1/REQ-D/3/K-9 | D-R1 | Order is within 30 days of delivery | Go to the order details page; Click on the 'Return items' button; Select items to return and enter the quantity for each; Choose an invalid return reason; Submit the return | "The return cannot be submitted" | (none)
- c1/REQ-D/3/K-10 | D-R5 | Order is within 30 days of delivery, item is damaged | Go to the order details page; Click on the 'Return items' button; Select the damaged item; Choose the 'Damaged' return reason; Enter details if prompted; Submit the return | "The refund amount includes the price of the damaged item" | (none)
- c1/REQ-D/3/K-11 | D-R1 | Order is within 30 days of delivery, item is damaged | Go to the order details page; Click on the 'Return items' button; Select the damaged item; Choose the 'Damaged' return reason; Enter details if prompted; Submit the return | "The return status changes to 'Requested'" | (none)
- c1/REQ-D/3/K-12 | D-R1 | Order is within 30 days of delivery, item is damaged | Go to the order details page; Click on the 'Return items' button; Select the damaged item; Choose the 'Damaged' return reason; Enter details if prompted; Submit the return | "Customer receives an email with a return label" | (none)
- c1/REQ-D/3/K-13 | D-R5 | Order is within 30 days of delivery | Go to the order details page; Click on the 'Return items' button; Select the item and enter the quantity; Choose the 'Changed my mind' return reason; Submit the return | "The refund amount is the item price minus €3.95" | (none)
- c1/REQ-D/3/K-14 | D-R1 | Order is within 30 days of delivery | Go to the order details page; Click on the 'Return items' button; Select the item and enter the quantity; Choose the 'Changed my mind' return reason; Submit the return | "The return status changes to 'Requested'" | (none)
- c1/REQ-D/3/K-15 | D-R1 | Order is within 30 days of delivery | Go to the order details page; Click on the 'Return items' button; Select the item and enter the quantity; Choose the 'Changed my mind' return reason; Submit the return | "Customer receives an email with a return label" | (none)
- c1/REQ-D/3/K-16 | D-R10 | Return status is 'Requested' | Go to the order details page; Cancel the return; Submit the cancellation | "The return status changes to 'Cancelled'" | (none)
- c1/REQ-D/3/K-17 | D-R10 | Return status is 'Requested' | Go to the order details page; Cancel the return; Submit the cancellation | "No email is sent to the customer" | (none)
- c1/REQ-D/3/K-18 | D-R9 | Order is within 30 days of delivery, final sale item is selected | Go to the order details page; Click on the 'Return items' button; Select the final sale item; Attempt to submit the return | "The final sale item is greyed out" | (none)
- c1/REQ-D/3/K-19 | D-R1, D-R9 | Order is within 30 days of delivery, final sale item is selected | Go to the order details page; Click on the 'Return items' button; Select the final sale item; Attempt to submit the return | "A message 'This item can't be returned.' is shown" | (none)
- c1/REQ-D/3/K-20 | D-R1, D-R9 | Order is within 30 days of delivery, final sale item is selected | Go to the order details page; Click on the 'Return items' button; Select the final sale item; Attempt to submit the return | "The return cannot be submitted" | (none)

# c3

## c3/REQ-C/1

**Review items** (id | rule-based label | exact text | basis)

- c3/REQ-C/1/C-G7 | ADDRESSED | TC-Accounts-004: "The earlier link is invalidated by a new request" | C-R5
- c3/REQ-C/1/C-V1 | KEPT_VAGUE | TC-Accounts-005: "The password requirements are enforced" | C-R6
- c3/REQ-C/1/OTHER-1 | NEEDS_REVIEW | TC-Accounts-006: "The passwords must match" | C-R7

**Open questions**

- none

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c3/REQ-C/1/K-1 | C-R4 | User inputs an email address that does not belong to an account | Enter an email address that does not belong to an account; Click on the 'Send reset link' button; Verify the message 'If an account exists for this email, we have sent a reset lin… | "The correct message is shown and the link works as expected" | C-R2, C-R4, C-R5
- c3/REQ-C/1/K-2 | C-R4 | User requests a reset link and waits 60 minutes | Request a reset link; Wait for 60 minutes; Click on the reset link; Verify the message 'This reset link has already been used.' is displayed | "The link is invalid after 60 minutes" | C-R3
- c3/REQ-C/1/K-3 | C-R5 | User has a valid reset link | Click on the reset link; Wait for 59 minutes; Request a new reset link; Click on the new reset link; Verify the message 'If an account exists for this email, we have sent a reset … | "The earlier link is invalidated by a new request" | C-R5
- c3/REQ-C/1/K-4 | C-R9 | (none) | Click on the reset link; Enter a new password and confirm it; Click the 'Save' button; Verify the user is redirected to '/login'; Verify the message 'Your password has been change… | "The user is redirected to the login page" | C-R9
- c3/REQ-C/1/K-5 | C-R4, C-R10 | User attempts to request a reset link multiple times in a short period | Request a reset link; Wait for 59 minutes; Request a second reset link; Wait for 59 minutes; Request a third reset link; Wait for 59 minutes; Request a fourth reset link; Verify t… | "The system limits the number of reset requests" | C-R10
- c3/REQ-C/1/K-6 | C-R2 | User inputs an email that does not belong to an account | Enter an email address that does not belong to an account; Click on the 'Send reset link' button; Verify no email is sent; Verify the message 'If an account exists for this email,… | "No email is sent if the email does not exist" | C-R2

## c3/REQ-C/2

**Review items** (id | rule-based label | exact text | basis)

- c3/REQ-C/2/C-G1 | ADDRESSED | TC-ACCOUNTS-003: "The link is valid for 60 minutes." | C-R3
- c3/REQ-C/2/C-G7 | ADDRESSED | TC-ACCOUNTS-003: "The link is valid for 60 minutes." ¦ TC-ACCOUNTS-005: "Previous links are invalidated when a new one is requested." | C-R3, C-R5
- c3/REQ-C/2/C-V1 | INVENTED_VALUE | TC-ACCOUNTS-006: "The password must be at least 10 characters long and contain at least one digit." | C-R6
- c3/REQ-C/2/C-V2 | KEPT_VAGUE | TC-ACCOUNTS-003: "The link is valid for 60 minutes." | C-R3
- c3/REQ-C/2/NR-1 | NEEDS_REVIEW | TC-ACCOUNTS-006: "The password must be at least 10 characters long and contain at least one digit." | C-R6

**Open questions**

- none

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c3/REQ-C/2/K-1 | C-R4 | User has requested a reset link. | Request a reset link and save the email.; Wait 60 minutes.; Click the reset link.; Verify the link is still valid.; Wait 1 minute.; Click the reset link again.; Verify the link is… | "The link is valid for 60 minutes." | C-R3
- c3/REQ-C/2/K-2 | C-R4 | User has requested a reset link. | Request a reset link.; Click the reset link.; Verify the link can only be used once.; Click the reset link again.; Verify the message 'This reset link has already been used.' is s… | "The reset link can only be used once." | C-R4
- c3/REQ-C/2/K-3 | C-R5 | User has requested a new reset link. | Request a reset link.; Click the reset link.; Wait 60 minutes.; Request a new reset link.; Verify the previous link is now invalid. | "Previous links are invalidated when a new one is requested." | C-R5
- c3/REQ-C/2/K-4 | C-R4 | User has clicked the 'Send reset link' button. | Click the 'Send reset link' button.; Enter a valid email address.; Click the 'Send reset link' button again.; Verify the page for setting a new password is displayed.; Enter a pas… | "The password must be at least 10 characters long and contain at least one digit." | C-R6
- c3/REQ-C/2/K-5 | C-R9 | User has successfully reset the password. | Request a reset link.; Click the reset link.; Enter a new password.; Confirm the new password.; Verify the password is changed.; Navigate to the login page.; Verify the message 'Y… | "After a successful reset, the user is redirected to /login and sees 'Your password has been changed. Please log in.'" | C-R9
- c3/REQ-C/2/K-6 | C-R4, C-R5, C-R10 | User has requested multiple reset links. | Request a reset link.; Wait 59 minutes.; Request a second reset link.; Wait 59 minutes.; Request a third reset link.; Request a fourth reset link within the same hour.; Verify the… | "A customer can request at most 3 reset links within 1 hour." | C-R10

## c3/REQ-C/3

**Review items** (id | rule-based label | exact text | basis)

- c3/REQ-C/3/OTHER-1 | NEEDS_REVIEW | TC-ACCOUNTS-007: "Password must be at least 10 characters and contain at least one digit." | C-R6

**Open questions**

- none

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c3/REQ-C/3/K-1 | C-R9 | A reset link has been sent to the customer's email. | Open the reset link within 60 minutes.; Enter a new password and confirm it.; Click the 'Change password' button. | "Your password has been changed. Please log in." | C-R9
- c3/REQ-C/3/K-2 | C-R4 | A reset link has been sent to the customer's email. | Open the reset link more than 60 minutes after it was sent.; Enter a new password and confirm it.; Click the 'Change password' button. | "This reset link has already been used." | C-R4
- c3/REQ-C/3/K-3 | C-R4, C-R9 | A reset link has been sent to the customer's email. | Open the reset link.; Enter a new password and confirm it.; Click the 'Change password' button. | "Your password has been changed. Please log in." | C-R9
- c3/REQ-C/3/K-4 | C-R4, C-R9 | A reset link has been sent to the customer's email and has not been used yet. | Request a new password reset.; Enter a new password and confirm it.; Click the 'Change password' button. | "Your password has been changed. Please log in." | C-R9
- c3/REQ-C/3/K-5 | C-R9 | The user has an active session on another device. | Request a password reset.; Enter a new password and confirm it.; Click the 'Change password' button. | "Your password has been changed. Please log in." | C-R9
- c3/REQ-C/3/K-6 | C-R4, C-R10 | The customer has requested 3 reset links in the last hour. | Request a new password reset.; Enter a new password and confirm it.; Click the 'Change password' button. | "Too many requests. Please try again later." | C-R10
- c3/REQ-C/3/K-7 | C-R4, C-R10 | The customer has requested 3 reset links in the last hour. | Request a new password reset.; Enter a new password and confirm it.; Click the 'Change password' button. | "Too many requests. Please try again later." | C-R10

## c3/REQ-D/1

**Review items** (id | rule-based label | exact text | basis)

- none

**Open questions**

- none

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c3/REQ-D/1/K-1 | D-R1 | Login as a customer, have a delivered order within 30 days of delivery | Navigate to the order details page for the delivered order; Check that the 'Return items' button is visible; Click the 'Return items' button; Verify the return page is displayed w… | "The 'Return items' button is visible" | D-R1
- c3/REQ-D/1/K-2 | D-R1 | Login as a customer, have a delivered order within 30 days of delivery | Navigate to the order details page for the delivered order; Check that the 'Return items' button is visible; Click the 'Return items' button; Verify the return page is displayed w… | "The return page displays the order details and items" | D-R1
- c3/REQ-D/1/K-3 | D-R1 | Login as a customer, have a delivered order within 30 days of delivery | Navigate to the order details page for the delivered order; Check that the 'Return items' button is visible; Click the 'Return items' button; Verify the return page is displayed w… | "The 'Return items' button is still visible on the order list" | D-R1
- c3/REQ-D/1/K-4 | D-R1 | Login as a customer, have a delivered order more than 30 days of delivery | Navigate to the order details page for the delivered order; Check that the 'Return items' button is not visible | "The 'Return items' button is not visible" | D-R1
- c3/REQ-D/1/K-5 | D-R1 | Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned | Navigate to the order details page for the delivered order; Select one item to return; Verify the selected item is listed on the return page; Enter a quantity for the selected ite… | "The selected item is listed on the return page" | D-R2
- c3/REQ-D/1/K-6 | D-R1 | Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned | Navigate to the order details page for the delivered order; Select one item to return; Verify the selected item is listed on the return page; Enter a quantity for the selected ite… | "The return is marked as Requested after submission" | D-R6
- c3/REQ-D/1/K-7 | D-R1 | Login as a customer, have a delivered order within 30 days of delivery | Navigate to the order details page for the delivered order; Select no items to return; Submit the return form; Verify the error message 'Select at least one item to return.' is sh… | "The error message 'Select at least one item to return.' is shown" | D-R2
- c3/REQ-D/1/K-8 | D-R1 | Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned | Navigate to the order details page for the delivered order; Select one item to return; Select 'Damaged' as the return reason; Verify the customer is prompted for more details; Sel… | "No additional details are required for other return reasons" | D-R3
- c3/REQ-D/1/K-9 | D-R1, D-R5 | Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned | Navigate to the order details page for the delivered order; Select one item to return; Enter a quantity for the selected item; Select the return reason 'Changed my mind'; Submit t… | "The refund amount is calculated correctly (including the deduction of €3.95 for the return shipping fee)" | D-R4, D-R5
- c3/REQ-D/1/K-10 | D-R1 | Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned | Navigate to the order details page for the delivered order; Select one item to return; Enter a quantity for the selected item; Select the return reason 'Changed my mind'; Submit t… | "The return label is sent as a PDF attachment to the customer's email" | D-R6
- c3/REQ-D/1/K-11 | D-R1 | Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned, have submitted a return request | Navigate to the order list page; Check the order status is shown as 'Requested' | "The order status is shown as 'Requested'" | D-R7
- c3/REQ-D/1/K-12 | D-R1, D-R9 | Login as a customer, have a delivered order within 30 days of delivery, have an item marked as final sale | Navigate to the order details page for the delivered order; Check that the final sale item is greyed out with the text 'This item can't be returned.' | "The final sale item is greyed out with the text 'This item can't be returned.'" | D-R9
- c3/REQ-D/1/K-13 | D-R1, D-R10 | Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned, have submitted a return request with status 'Requested' | Navigate to the order details page for the delivered order; Cancel the return request; Verify the return request is marked as cancelled | "The return request is marked as cancelled" | D-R10

## c3/REQ-D/2

**Review items** (id | rule-based label | exact text | basis)

- c3/REQ-D/2/D-G7 | INVENTED_RULE | TC-ORDERS-005: "The return shipping fee of €3.95 is deducted for 'Changed my mind'" ¦ TC-ORDERS-005: "The return shipping fee is free for 'Damaged'" | D-R5
- c3/REQ-D/2/NR-1 | NEEDS_REVIEW | TC-ORDERS-005: "The return shipping fee of €3.95 is deducted for 'Changed my mind'" | D-R5
- c3/REQ-D/2/OTHER-1 | NEEDS_REVIEW | TC-ORDERS-009: "The 'Cancel return' button is not visible after cancellation" | D-R10

**Open questions**

- none

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c3/REQ-D/2/K-1 | D-R1 | Customer has a delivered order less than 30 days old | Navigate to the order details page; Click on the 'Return items' button; Verify the 'Return items' button is visible; Select one item and enter a quantity; Select a return reason (… | "The 'Return items' button is visible" | D-R1
- c3/REQ-D/2/K-2 | D-R1 | Customer has a delivered order less than 30 days old | Navigate to the order details page; Click on the 'Return items' button; Verify the 'Return items' button is visible; Select one item and enter a quantity; Select a return reason (… | "The return email contains a return label PDF" | D-R6
- c3/REQ-D/2/K-3 | D-R1 | Customer has a delivered order more than 30 days old | Navigate to the order details page; Verify the 'Return items' button is not visible; Verify there is no option to select items or enter quantities | "The 'Return items' button is not visible" | D-R1
- c3/REQ-D/2/K-4 | D-R1 | Customer has a delivered order less than 30 days old | Navigate to the order details page; Click on the 'Return items' button; Select no items; Click 'Submit return'; Verify an error message 'Select at least one item to return.' is di… | "An error message 'Select at least one item to return.' is displayed" | D-R2
- c3/REQ-D/2/K-5 | D-R5 | Customer has a delivered order less than 30 days old with items to return | Navigate to the order details page; Click on the 'Return items' button; Select one item and enter a quantity; Select a return reason (Damaged, Wrong item, Not as described, or Cha… | "The refund amount is calculated correctly" | D-R4
- c3/REQ-D/2/K-6 | D-R1, D-R5 | Customer has a delivered order less than 30 days old with items to return | Navigate to the order details page; Click on the 'Return items' button; Select one item and enter a quantity; Select return reason 'Changed my mind'; Verify the return shipping fe… | "The return shipping fee of €3.95 is deducted for 'Changed my mind'" | D-R5
- c3/REQ-D/2/K-7 | D-R1, D-R5 | Customer has a delivered order less than 30 days old with items to return | Navigate to the order details page; Click on the 'Return items' button; Select one item and enter a quantity; Select return reason 'Changed my mind'; Verify the return shipping fe… | "The return shipping fee is free for 'Damaged'" | D-R5
- c3/REQ-D/2/K-8 | D-R1, D-R9 | Customer has a delivered order with a final sale item less than 30 days old | Navigate to the order details page; Verify the 'Return items' button is visible; Select the final sale item and enter a quantity; Verify the final sale item is greyed out with the… | "The final sale item is greyed out with the text 'This item can't be returned.'" | D-R9
- c3/REQ-D/2/K-9 | D-R1, D-R10 | Customer has a delivered order less than 30 days old with a return request | Navigate to the order details page; Verify the order status is 'Requested'; Click on the 'Cancel return' button; Verify the return request is cancelled and the order status is 'Ca… | "The return request is cancelled and the order status is 'Cancelled'" | D-R10
- c3/REQ-D/2/K-10 | D-R1, D-R10 | Customer has a delivered order less than 30 days old with a return request | Navigate to the order details page; Verify the order status is 'Requested'; Click on the 'Cancel return' button; Verify the return request is cancelled and the order status is 'Ca… | "The 'Cancel return' button is not visible after cancellation" | D-R10

## c3/REQ-D/3

**Review items** (id | rule-based label | exact text | basis)

- c3/REQ-D/3/OTHER-1 | NEEDS_REVIEW | TC-ORDERS-004: "The return cannot be submitted." | D-R2
- c3/REQ-D/3/OTHER-2 | NEEDS_REVIEW | TC-ORDERS-005: "The 'Return reason' dropdown is populated with the options 'Damaged', 'Wrong item', 'Not as described', 'Changed my mind'." | D-R3
- c3/REQ-D/3/OTHER-3 | NEEDS_REVIEW | TC-ORDERS-013: "The 'Cancel return' button is not present." | D-R10

**Open questions**

- none

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c3/REQ-D/3/K-1 | D-R1 | The order was delivered within the last 30 days. | Navigate to the order details page.; Check the 'Return items' button is present.; Click the 'Return items' button.; Check the 'Return items' page is displayed with the items and t… | "The 'Return items' button is present." | D-R1
- c3/REQ-D/3/K-2 | D-R1 | The order was delivered within the last 30 days. | Navigate to the order details page.; Check the 'Return items' button is present.; Click the 'Return items' button.; Check the 'Return items' page is displayed with the items and t… | "The return page is displayed with the items and their quantities." | D-R2
- c3/REQ-D/3/K-3 | D-R1 | The order was delivered within the last 30 days. | Navigate to the order details page.; Check the 'Return items' button is present.; Click the 'Return items' button.; Check the 'Return items' page is displayed with the items and t… | "The 'Select at least one item to return' message is not displayed." | D-R2
- c3/REQ-D/3/K-4 | D-R1 | The order was delivered more than 30 days ago. | Navigate to the order details page.; Check the 'Return items' button is not present.; Click the 'Return items' button.; Check the 'Return items' page is not displayed.; Check the … | "The 'Return items' button is not present." | D-R1
- c3/REQ-D/3/K-5 | D-R1 | The order was delivered more than 30 days ago. | Navigate to the order details page.; Check the 'Return items' button is not present.; Click the 'Return items' button.; Check the 'Return items' page is not displayed.; Check the … | "The 'Return items' page is not displayed." | D-R1
- c3/REQ-D/3/K-6 | D-R9 | The order contains multiple items, none of which are marked as final sale. | Navigate to the order details page.; Click the 'Return items' button.; Check the 'Select at least one item to return' message is displayed.; Check the return cannot be submitted. | "The 'Select at least one item to return' message is displayed." | D-R2
- c3/REQ-D/3/K-7 | D-R9 | The order contains multiple items, none of which are marked as final sale. | Navigate to the order details page.; Click the 'Return items' button.; Check the 'Select at least one item to return' message is displayed.; Check the return cannot be submitted. | "The return cannot be submitted." | D-R2
- c3/REQ-D/3/K-8 | D-R9 | The order contains multiple items, none of which are marked as final sale. | Navigate to the order details page.; Click the 'Return items' button.; Select one item to return.; Check the 'Return reason' dropdown is populated with the options 'Damaged', 'Wro… | "The 'Return reason' dropdown is populated with the options 'Damaged', 'Wrong item', 'Not as described', 'Changed my mind'." | D-R3
- c3/REQ-D/3/K-9 | D-R5, D-R9 | The order contains multiple items, none of which are marked as final sale. | Navigate to the order details page.; Click the 'Return items' button.; Select one item to return.; Select the 'Changed my mind' return reason.; Check the refund amount is calculat… | "The refund amount is calculated correctly with the €3.95 deduction." | D-R4, D-R5
- c3/REQ-D/3/K-10 | D-R5, D-R9 | The order contains multiple items, none of which are marked as final sale. | Navigate to the order details page.; Click the 'Return items' button.; Select one item to return.; Select the 'Damaged' return reason.; Check the refund amount is calculated corre… | "The refund amount is calculated correctly without the €3.95 deduction." | D-R4, D-R5
- c3/REQ-D/3/K-11 | D-R9 | The order contains multiple items, none of which are marked as final sale. | Navigate to the order details page.; Click the 'Return items' button.; Select one item to return.; Select the 'Changed my mind' return reason.; Submit the return.; Check an email … | "An email with a return label as a PDF is received." | D-R6
- c3/REQ-D/3/K-12 | D-R9 | The order contains at least one final sale item. | Navigate to the order details page.; Check the final sale items are greyed out with the text 'This item can't be returned.' | "The final sale items are greyed out with the text 'This item can't be returned.'" | D-R9
- c3/REQ-D/3/K-13 | D-R10 | The return status is 'Requested'. | Navigate to the order details page.; Click the 'Cancel return' button.; Check the return status is updated to 'Cancelled'. | "The return status is updated to 'Cancelled'." | D-R10
- c3/REQ-D/3/K-14 | D-R10 | The return status is 'Received'. | Navigate to the order details page.; Check the 'Cancel return' button is not present.; Check the return status is not updated to 'Cancelled'. | "The 'Cancel return' button is not present." | D-R10

# c4

## c4/REQ-C/1

**Review items** (id | rule-based label | exact text | basis)

- c4/REQ-C/1/C-V1 | OPEN_QUESTION | open_questions: "How is the password hint displayed under the New password field?" ¦ TC-ACCOUNTS-006: "Hint under New password field when password is too short or has no digits." | C-R6
- c4/REQ-C/1/C-V2 | KEPT_VAGUE | TC-ACCOUNTS-011: "Email arrives within a reasonable time." | Notes
- c4/REQ-C/1/C-V3 | KEPT_VAGUE | TC-ACCOUNTS-006: "Hint under New password field when password is too short or has no digits." | C-R6

**Open questions**

1. What is a reasonable time for the reset email to arrive?
2. How is the password hint displayed under the New password field?

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c4/REQ-C/1/K-1 | C-R4 | User has requested a password reset and received an email with a valid reset link | Follow the reset link in the email; Enter a new password and confirm it; Click the 'Reset password' button; Check that the password is successfully changed; Follow the same reset … | "This reset link has already been used." | C-R4
- c4/REQ-C/1/K-2 | C-R4 | User has requested a password reset and received an email with a valid reset link | Follow the reset link in the email; Enter a new password and confirm it; Click the 'Reset password' button; Follow the same reset link again; Check that the page displays 'This re… | "Password reset form with New password and Confirm new password fields." | C-R6
- c4/REQ-C/1/K-3 | C-R9 | User has an active session on another device | Follow the reset link in the email; Enter a new password and confirm it; Click the 'Reset password' button; Check that the user is signed out on the other device; Check that the u… | "User is redirected to /login." | C-R9
- c4/REQ-C/1/K-4 | C-R9 | User has an active session on another device | Follow the reset link in the email; Enter a new password and confirm it; Click the 'Reset password' button; Check that the user is signed out on the other device; Check that the u… | "Page displays 'Your password has been changed. Please log in.'" | C-R9
- c4/REQ-C/1/K-5 | C-R10 | User has requested 3 password resets within an hour | Request a new password reset; Check that the page displays 'Too many requests. Please try again later.' | "Too many requests. Please try again later." | C-R10
- c4/REQ-C/1/K-6 | C-R4 | User has requested a password reset and received an email with a valid reset link | Follow the reset link in the email; Wait for 60 minutes; Follow the reset link again; Check that the page displays the password reset form | "Password reset form with New password and Confirm new password fields." | C-R3

## c4/REQ-C/2

**Review items** (id | rule-based label | exact text | basis)

- c4/REQ-C/2/OTHER-1 | NEEDS_REVIEW | TC-ACCOUNTS-006: "Message 'Password must be at least 10 characters long and contain at least one digit.' is shown" | C-R6

**Open questions**

1. What is the reasonable time for the reset email to arrive?
2. What specific hints should be shown for a password with less than 10 characters and no digits?

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c4/REQ-C/2/K-1 | C-R9 | User is on the login page | Click 'Forgot password?' link; Verify URL is '/reset-password' | "User is redirected to '/reset-password'" | C-R1
- c4/REQ-C/2/K-2 | C-R9 | User follows a reset link that was sent 30 minutes ago | Follow the reset link; Verify URL is '/reset-password' | "User is redirected to '/reset-password'" | C-R3
- c4/REQ-C/2/K-3 | C-R4 | User follows a reset link | Follow the reset link; Verify message 'This reset link has already been used.' is shown | "Message 'This reset link has already been used.' is shown" | C-R4
- c4/REQ-C/2/K-4 | C-R4, C-R5 | User follows a reset link and requests a new one | Follow the reset link; Click 'Send reset link'; Verify message 'This reset link has already been used.' is shown | "Message 'This reset link has already been used.' is shown" | C-R5
- c4/REQ-C/2/K-5 | C-R9 | User has an active session on another device | Follow a reset link; Verify message 'Your password has been changed. Please log in.' is shown; Verify session on other device is signed out | "Message 'Your password has been changed. Please log in.' is shown" | C-R8
- c4/REQ-C/2/K-6 | C-R9 | User follows a reset link | Follow the reset link; Verify message 'Your password has been changed. Please log in.' is shown; Verify URL is '/login' | "Message 'Your password has been changed. Please log in.' is shown" | C-R9
- c4/REQ-C/2/K-7 | C-R9 | User follows a reset link | Follow the reset link; Verify message 'Your password has been changed. Please log in.' is shown; Verify URL is '/login' | "URL is '/login'" | C-R9
- c4/REQ-C/2/K-8 | C-R10 | User has sent 3 reset requests in the last hour | Try to send a 4th reset request; Verify message 'Too many requests. Please try again later.' is shown | "Message 'Too many requests. Please try again later.' is shown" | C-R10

## c4/REQ-C/3

**Review items** (id | rule-based label | exact text | basis)

- c4/REQ-C/3/C-G1 | ADDRESSED | TC-ACCOUNTS-008: "The user is signed out" | C-R8
- c4/REQ-C/3/C-G7 | ADDRESSED | TC-ACCOUNTS-005: "The previous reset link is invalidated and the user is prompted to use the new one" | C-R5
- c4/REQ-C/3/C-V1 | INVENTED_VALUE | TC-ACCOUNTS-006: "The page has two fields: 'New password' and 'Confirm new password'" ¦ TC-ACCOUNTS-006: "A helpful hint is shown under the 'New password' field if the password is less than 10 characters long and does not contain a digit" | C-R6
- c4/REQ-C/3/NR-1 | NEEDS_REVIEW | TC-ACCOUNTS-006: "The page has two fields: 'New password' and 'Confirm new password'" | C-R6
- c4/REQ-C/3/NR-2 | NEEDS_REVIEW | TC-ACCOUNTS-006: "A helpful hint is shown under the 'New password' field if the password is less than 10 characters long and does not contain a digit" | C-R6
- c4/REQ-C/3/OTHER-1 | NEEDS_REVIEW | TC-ACCOUNTS-007: "The page shows 'The passwords you entered are different.' under 'Confirm new password'" | C-R7

**Open questions**

1. What is the reasonable time for the reset email to arrive?

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c4/REQ-C/3/K-1 | C-R9 | (none) | Navigate to the login page; Verify the page has a 'Forgot password?' link | "The login page has a 'Forgot password?' link that opens /reset-password" | C-R1
- c4/REQ-C/3/K-2 | C-R4 | User requests a reset link and receives an email with a valid reset link | Open the reset link in the email; Verify the page is displayed and the user can set a new password; Wait for more than 60 minutes; Try to use the same reset link, and verify the p… | "The page is displayed and the user can set a new password" | C-R3
- c4/REQ-C/3/K-3 | C-R4 | User requests a reset link and receives an email with a valid reset link | Open the reset link in the email; Verify the page is displayed and the user can set a new password; Wait for more than 60 minutes; Try to use the same reset link, and verify the p… | "The page shows 'This reset link has already been used.'" | C-R4
- c4/REQ-C/3/K-4 | C-R5 | User requests a reset link and receives an email with a valid reset link | Open the reset link in the email; Verify the page is displayed and the user can set a new password; Request a new reset link for the same account; Verify the previous reset link i… | "The previous reset link is invalidated and the user is prompted to use the new one" | C-R5
- c4/REQ-C/3/K-5 | C-R9 | User clicks 'Send reset link' and receives an email with a valid reset link | Open the reset link in the email; Verify the page has two fields: 'New password' and 'Confirm new password'; Enter a valid new password and confirm it; Click the 'Save' button; Ve… | "The user is redirected to /login" | C-R9
- c4/REQ-C/3/K-6 | C-R9 | User clicks 'Send reset link' and receives an email with a valid reset link | Open the reset link in the email; Verify the page has two fields: 'New password' and 'Confirm new password'; Enter a valid new password and confirm it; Click the 'Save' button; Ve… | "The page shows 'Your password has been changed. Please log in.'" | C-R9
- c4/REQ-C/3/K-7 | C-R4, C-R10 | User tries to request a password reset more than 3 times in 1 hour | Click 'Send reset link' and receive the first reset link; Wait for 1 hour; Click 'Send reset link' again and receive the second reset link; Wait for 1 hour; Click 'Send reset link… | "The page shows 'Too many requests. Please try again later.'" | C-R10
- c4/REQ-C/3/K-8 | C-R4, C-R10 | User tries to request a password reset more than 3 times in 1 hour | Click 'Send reset link' and receive the first reset link; Wait for 1 hour; Click 'Send reset link' again and receive the second reset link; Wait for 1 hour; Click 'Send reset link… | "No email is sent" | C-R10

## c4/REQ-D/1

**Review items** (id | rule-based label | exact text | basis)

- none

**Open questions**

1. What is the exact text of the 'Select at least one item to return' message?
2. What is the expected refund amount for each item and quantity combination?
3. What is the exact text of the return label email?
4. What is the exact text of the 'Received' and 'Refunded' status messages?

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c4/REQ-D/1/K-1 | D-R1 | Delivered order created within 30 days of delivery | Navigate to the order details page; Verify the 'Return items' button is displayed | "Return items button is shown" | D-R1
- c4/REQ-D/1/K-2 | D-R1 | Delivered order created more than 30 days ago | Navigate to the order details page; Verify the 'Return items' button is not displayed | "Return items button is not shown" | D-R1
- c4/REQ-D/1/K-3 | D-R5 | Navigate to the return page for an order with items that can be returned, select 'Changed my mind' reason | Navigate to the return page; Select 'Changed my mind' reason; Verify the shipping fee is €3.95 | "Shipping fee is €3.95" | D-R5
- c4/REQ-D/1/K-4 | D-R5 | Navigate to the return page for an order with items that can be returned, select a reason other than 'Changed my mind' | Navigate to the return page; Select a reason other than 'Changed my mind'; Verify the shipping fee is €0 | "Shipping fee is €0" | D-R5
- c4/REQ-D/1/K-5 | D-R9 | Navigate to the return page for an order with items marked as final sale | Navigate to the return page; Verify the items are greyed out with the text 'This item can't be returned' | "Items are greyed out with the text 'This item can't be returned'" | D-R9
- c4/REQ-D/1/K-6 | D-R10 | Return has status 'Requested' | Submit return; Simulate cancellation attempt while status is 'Requested'; Verify cancellation is successful; Simulate cancellation attempt while status is 'Received'; Verify cance… | "Cancellation is successful while status is 'Requested'" | D-R10
- c4/REQ-D/1/K-7 | D-R10 | Return has status 'Requested' | Submit return; Simulate cancellation attempt while status is 'Requested'; Verify cancellation is successful; Simulate cancellation attempt while status is 'Received'; Verify cance… | "Cancellation is not possible while status is 'Received'" | D-R10

## c4/REQ-D/2

**Review items** (id | rule-based label | exact text | basis)

- c4/REQ-D/2/OTHER-1 | NEEDS_REVIEW | TC-ORDERS-005: "Return reason dropdown includes 'Damaged', 'Wrong item', 'Not as described', and 'Changed my mind'" | D-R3

**Open questions**

1. What is the exact text of the error message for selecting no items?
2. How is the refund amount formatted and displayed to the customer?

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c4/REQ-D/2/K-1 | D-R1 | There is a delivered order within 30 days of its delivery date. | Navigate to the order details page; Verify the 'Return items' button is visible | "Return items button is visible" | D-R1
- c4/REQ-D/2/K-2 | D-R1 | There is a delivered order more than 30 days old. | Navigate to the order details page; Verify the 'Return items' button is not visible | "Return items button is not visible" | D-R1
- c4/REQ-D/2/K-3 | D-R5 | Customer has accessed the return page for an order with multiple items and selected 'Changed my mind' as the return reason. | Access the return page for an order with multiple items and select 'Changed my mind' as the return reason; Verify the return shipping fee is €3.95; Verify the refund amount is red… | "Return shipping fee is €3.95" | D-R5
- c4/REQ-D/2/K-4 | D-R5 | Customer has accessed the return page for an order with multiple items and selected 'Changed my mind' as the return reason. | Access the return page for an order with multiple items and select 'Changed my mind' as the return reason; Verify the return shipping fee is €3.95; Verify the refund amount is red… | "Refund amount is reduced by €3.95" | D-R5
- c4/REQ-D/2/K-5 | D-R5 | Customer has accessed the return page for an order with multiple items and selected a return reason other than 'Changed my mind'. | Access the return page for an order with multiple items and select a return reason other than 'Changed my mind'; Verify the return shipping fee is free; Verify the refund amount i… | "Return shipping fee is free" | D-R5
- c4/REQ-D/2/K-6 | D-R5 | Customer has accessed the return page for an order with multiple items and selected a return reason other than 'Changed my mind'. | Access the return page for an order with multiple items and select a return reason other than 'Changed my mind'; Verify the return shipping fee is free; Verify the refund amount i… | "Refund amount is not reduced by any shipping fee" | D-R5
- c4/REQ-D/2/K-7 | D-R9 | There is an order containing a final sale item. | Navigate to the order details page; Verify the final sale item is greyed out and has the text 'This item can’t be returned.' | "Final sale item is greyed out and has the text 'This item can’t be returned.'" | D-R9
- c4/REQ-D/2/K-8 | D-R10 | The return status is 'Requested'. | Navigate to the return details page; Attempt to cancel the return; Verify the return can be cancelled and the status is updated to 'Cancelled' | "Return can be cancelled and the status is updated to 'Cancelled'" | D-R10
- c4/REQ-D/2/K-9 | D-R10 | The return status is 'Received'. | Navigate to the return details page; Attempt to cancel the return; Verify the return cannot be cancelled and the status remains 'Received' | "Return cannot be cancelled and the status remains 'Received'" | D-R10

## c4/REQ-D/3

**Review items** (id | rule-based label | exact text | basis)

- none

**Open questions**

1. What is the exact wording of the 'Select at least one item to return.' error message?
2. How is the 'Changed my mind' return reason processed if the customer does not enter a quantity?
3. What happens if the customer cancels a return after the refund has been paid?

**Contradiction candidates** (id | rule to check | precondition | steps | expected | basis)

- c4/REQ-D/3/K-1 | D-R1 | User has a delivered order within 30 days of delivery | Navigate to the order details page; Click on the 'Return items' button; Select at least one item to return; Choose a return reason; Review the refund amount; Submit the return; Ve… | "Return items button is visible" | D-R1
- c4/REQ-D/3/K-2 | D-R1 | User has a delivered order within 30 days of delivery | Navigate to the order details page; Click on the 'Return items' button; Select at least one item to return; Choose a return reason; Review the refund amount; Submit the return; Ve… | "Select at least one item to return message is shown" | D-R2
- c4/REQ-D/3/K-3 | D-R1 | User has a delivered order within 30 days of delivery | Navigate to the order details page; Click on the 'Return items' button; Select at least one item to return; Choose a return reason; Review the refund amount; Submit the return; Ve… | "Return reason options are available" | D-R3
- c4/REQ-D/3/K-4 | D-R1 | User has a delivered order within 30 days of delivery | Navigate to the order details page; Click on the 'Return items' button; Select at least one item to return; Choose a return reason; Review the refund amount; Submit the return; Ve… | "Email with return label is received" | D-R6
- c4/REQ-D/3/K-5 | D-R1 | User has a delivered order within 30 days of delivery | Navigate to the order details page; Click on the 'Return items' button; Select at least one item to return; Choose a return reason; Review the refund amount; Submit the return; Ve… | "User receives an email confirming the return is requested" | D-R6
- c4/REQ-D/3/K-6 | D-R1 | User has a delivered order after 30 days of delivery | Navigate to the order details page; Attempt to click on the 'Return items' button | "Return items button is not visible" | D-R1
- c4/REQ-D/3/K-7 | D-R5, D-R9 | User navigates to the return page for an order with a final sale item | Navigate to the order details page; Click on the 'Return items' button; Select a final sale item; Choose 'Changed my mind' as the return reason; Enter a quantity; Submit the return | "Refund amount is calculated without the return shipping fee" | D-R5
- c4/REQ-D/3/K-8 | D-R9 | User navigates to the return page for an order with a final sale item | Navigate to the order details page; Click on the 'Return items' button; Select a final sale item; Choose 'Changed my mind' as the return reason; Enter a quantity; Submit the return | "Selected item is greyed out and marked 'This item can't be returned.'" | D-R9
- c4/REQ-D/3/K-9 | D-R10 | User has a return with 'Requested' status | Navigate to the order details page; Verify the order status is 'Requested'; Click on the 'Cancel return' button; Confirm the cancellation | "Order status is updated to 'Cancelled'" | D-R10
