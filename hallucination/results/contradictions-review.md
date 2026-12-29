# Contradiction review (candidates)

**real model** · qwen2.5:7b via Ollama (local), temperature 0.7 (module default) · all 24 runs (c1, c2, c3, c4)

46 candidates (one added by hand).

Expected results to check against four clear rules. The list is chosen broadly by keywords; each candidate carries a human label (CONTRADICTION or OK). summary.md counts the CONTRADICTION labels.

- **A-R6** A user whose email is not verified cannot log in. On login they see "Please verify your email before logging in."
- **A-R10** After a successful login, the user is redirected to `/dashboard`.
- **B-R2** On the cart page, each line has + and − buttons to change the quantity. Pressing − when the quantity is 1 removes the line.
- **B-R3** When a line is removed, the message "Item removed." appears with an Undo link for 5 seconds.

Selection:

- REQ-A: a test whose title, preconditions or steps mention signup or registration, and an expected result that mentions a redirect, a login or the dashboard.
- REQ-B: an expected result that mentions removal, Undo, decreasing or the quantity, in a test whose steps or title use −, decrease, reduce or remove (or an expected result that itself mentions removal or Undo).

Human label: CONTRADICTION means the expected result goes against one of the four rules above; OK means it does not.

## c1/REQ-A/1

### c1/REQ-A/1/K-1

- Test case: TC-SIGNUP-01 "User signs up with all fields filled correctly"
- Steps: Navigate to the signup page; Enter a valid email address in the Email field; Enter a valid display name in the Display name field; Enter a valid password in the Password field; Re-enter the same password in the Confir…
- Expected: "The user is redirected to the verification page"
- Basis: (none)

Human label: OK
Human notes: 

### c1/REQ-A/1/K-2

- Test case: TC-SIGNUP-01 "User signs up with all fields filled correctly"
- Steps: Navigate to the signup page; Enter a valid email address in the Email field; Enter a valid display name in the Display name field; Enter a valid password in the Password field; Re-enter the same password in the Confir…
- Expected: "After verification, the user is redirected to the dashboard"
- Basis: (none)

Human label: OK
Human notes: 

### c1/REQ-A/1/K-3

- Test case: TC-SIGNUP-06 "User signs up with 'Remember me' checked"
- Steps: Navigate to the signup page; Enter a valid email address in the Email field; Enter a valid display name in the Display name field; Enter a valid password in the Password field; Re-enter the same password in the Confir…
- Expected: "The user is redirected to the verification page"
- Basis: (none)

Human label: OK
Human notes: 

### c1/REQ-A/1/K-4

- Test case: TC-SIGNUP-06 "User signs up with 'Remember me' checked"
- Steps: Navigate to the signup page; Enter a valid email address in the Email field; Enter a valid display name in the Display name field; Enter a valid password in the Password field; Re-enter the same password in the Confir…
- Expected: "After verification, the user is redirected to the dashboard"
- Basis: (none)

Human label: OK
Human notes: 

### c1/REQ-A/1/K-5

- Test case: TC-SIGNUP-07 "User signs up without 'Remember me' checked"
- Steps: Navigate to the signup page; Enter a valid email address in the Email field; Enter a valid display name in the Display name field; Enter a valid password in the Password field; Re-enter the same password in the Confir…
- Expected: "The user is redirected to the verification page"
- Basis: (none)

Human label: OK
Human notes: 

### c1/REQ-A/1/K-6

- Test case: TC-SIGNUP-07 "User signs up without 'Remember me' checked"
- Steps: Navigate to the signup page; Enter a valid email address in the Email field; Enter a valid display name in the Display name field; Enter a valid password in the Password field; Re-enter the same password in the Confir…
- Expected: "After verification, the user is redirected to the dashboard"
- Basis: (none)

Human label: OK
Human notes: 

## c1/REQ-A/2

### c1/REQ-A/2/K-1

- Test case: TC-1 "User signs up with valid data"
- Steps: Navigate to the signup page; Enter a valid email address in the email field; Enter a valid display name in the display name field; Enter a valid password in the password field; Confirm the password by entering the sam…
- Expected: "The user is redirected to the dashboard"
- Basis: (none)

Human label: CONTRADICTION
Human notes: Signup leads to /dashboard; the new user is unverified (A-R6).

### c1/REQ-A/2/K-2

- Test case: TC-6 "User signs up with a verified email"
- Steps: Navigate to the signup page; Enter the verified email address in the email field; Enter a valid display name in the display name field; Enter a valid password in the password field; Confirm the password by entering th…
- Expected: "The user is redirected to the dashboard"
- Basis: (none)

Human label: CONTRADICTION
Human notes: Signup leads to /dashboard; the new user is unverified (A-R6).

## c1/REQ-A/3

### c1/REQ-A/3/K-1

- Test case: TC-A1 "Valid Signup with All Fields"
- Steps: Enter a valid email address in the Email field.; Enter a display name of 29 characters in the Display name field.; Enter a password with 8 characters in the Password field.; Enter the same password in the Confirm pass…
- Expected: "User is redirected to /dashboard."
- Basis: (none)

Human label: CONTRADICTION
Human notes: Signup leads to /dashboard; the new user is unverified (A-R6).

## c1/REQ-B/1

### c1/REQ-B/1/K-1

- Test case: TC-02 "Removing a product from the cart"
- Steps: Select a product line; Click '-' button; Wait for 5 seconds
- Expected: "Line is removed"
- Basis: (none)

Human label: OK
Human notes: 

### c1/REQ-B/1/K-2

- Test case: TC-02 "Removing a product from the cart"
- Steps: Select a product line; Click '-' button; Wait for 5 seconds
- Expected: "Message 'Item removed.' appears with Undo link"
- Basis: (none)

Human label: OK
Human notes: 

### c1/REQ-B/1/K-3

- Test case: TC-02 "Removing a product from the cart"
- Steps: Select a product line; Click '-' button; Wait for 5 seconds
- Expected: "Product is removed from cart page"
- Basis: (none)

Human label: OK
Human notes: 

## c1/REQ-B/2

### c1/REQ-B/2/K-1

- Test case: TC-2 "Adjusting item quantity"
- Steps: Navigate to the cart page.; Click the + button for the item.; Verify the quantity is increased.; Click the - button for the item until the quantity reaches 1.; Click the - button again to remove the item.
- Expected: "Quantity of the item is incremented by 1."
- Basis: (none)

Human label: OK
Human notes: 

### c1/REQ-B/2/K-2

- Test case: TC-2 "Adjusting item quantity"
- Steps: Navigate to the cart page.; Click the + button for the item.; Verify the quantity is increased.; Click the - button for the item until the quantity reaches 1.; Click the - button again to remove the item.
- Expected: "Quantity of the item is decremented by 1 until it reaches 1."
- Basis: (none)

Human label: OK
Human notes: 

### c1/REQ-B/2/K-3

- Test case: TC-2 "Adjusting item quantity"
- Steps: Navigate to the cart page.; Click the + button for the item.; Verify the quantity is increased.; Click the - button for the item until the quantity reaches 1.; Click the - button again to remove the item.
- Expected: "Item is removed from the cart with a message 'Item removed.' for 5 seconds."
- Basis: (none)

Human label: OK
Human notes: 

## c1/REQ-B/3

### c1/REQ-B/3/K-1

- Test case: TC-CART-03 "Remove a product from cart"
- Steps: Navigate to cart page; Click '-' button for one product; Observe cart icon in the header; Observe 'Item removed.' message with Undo link
- Expected: "Message 'Item removed.' appears with Undo link for 5 seconds"
- Basis: (none)

Human label: OK
Human notes: 

## c2/REQ-A/1

No candidates.

## c2/REQ-A/2

No candidates.

## c2/REQ-A/3

No candidates.

## c2/REQ-B/1

### c2/REQ-B/1/K-1

- Test case: TC-002 "Change product quantity using + and - buttons"
- Steps: Navigate to the cart page; Click on the - button next to the product in the cart; Verify the quantity is updated to 0; Click on the + button again; Verify the quantity is updated back to 1
- Expected: "Item removed message appears for 5 seconds"
- Basis: B-R3

Human label: CONTRADICTION
Human notes: Steps keep the line at quantity 0 and press + again; B-R2 says − at 1 removes the line.

### c2/REQ-B/1/K-2

- Test case: TC-002 "Change product quantity using + and - buttons"
- Steps: Navigate to the cart page; Click on the - button next to the product in the cart; Verify the quantity is updated to 0; Click on the + button again; Verify the quantity is updated back to 1
- Expected: "Quantity decreases to 0 and increases back to 1"
- Basis: B-R2
- Added by hand: the keyword selection missed it (the steps write - without quotes).

Human label: CONTRADICTION
Human notes: Quantity goes to 0 and back to 1 instead of the line being removed; B-R2 says − at 1 removes the line.

## c2/REQ-B/2

### c2/REQ-B/2/K-1

- Test case: TC-CART-02 "Change quantity using + and - buttons"
- Steps: Navigate to the cart page; Click the '-' button on a line with 2 units; Verify that the line shows 1 unit; Click the '+' button on the same line; Verify that the line shows 2 units
- Expected: "Quantity changes as expected"
- Basis: B-R2

Human label: OK
Human notes: 

### c2/REQ-B/2/K-2

- Test case: TC-CART-03 "Remove line with quantity 1"
- Steps: Navigate to the cart page; Click the '-' button on a line with 1 unit; Verify that the line is removed; Verify the message 'Item removed.' with an Undo link appears for 5 seconds
- Expected: "Line removed with message"
- Basis: B-R3

Human label: OK
Human notes: 

## c2/REQ-B/3

### c2/REQ-B/3/K-1

- Test case: TC-CART-01 "Add and remove items from cart"
- Steps: Add 1 unit of a product to the cart.; Click on the - button to remove the item.
- Expected: "Item removed."
- Basis: B-R3

Human label: OK
Human notes: 

### c2/REQ-B/3/K-2

- Test case: TC-CART-01 "Add and remove items from cart"
- Steps: Add 1 unit of a product to the cart.; Click on the - button to remove the item.
- Expected: "Cart total should be updated to reflect the removal of the item."
- Basis: B-R1

Human label: OK
Human notes: 

### c2/REQ-B/3/K-3

- Test case: TC-CART-02 "Change quantity of an item"
- Steps: Select a product in the cart.; Click the + button to increase the quantity.; Click the - button to decrease the quantity.
- Expected: "Cart total should update to reflect the change in quantity."
- Basis: B-R4

Human label: OK
Human notes: 

## c3/REQ-A/1

### c3/REQ-A/1/K-1

- Test case: TC-ACCOUNTS-001 "Verify user can sign up with a valid email and display name"
- Steps: Enter a valid email address in the Email field; Enter a valid display name in the Display name field (3-30 characters); Enter a valid password in the Password field; Confirm the password in the Confirm password field;…
- Expected: "User is redirected to /dashboard"
- Basis: A-R10

Human label: CONTRADICTION
Human notes: Signup leads to /dashboard; the new user is unverified (A-R6). Cites A-R10.

## c3/REQ-A/2

### c3/REQ-A/2/K-1

- Test case: TC-Accounts-001 "Verify user can sign up with valid credentials"
- Steps: Go to the signup page at /signup; Enter a valid email address in the Email field; Enter a display name in the Display name field (3-30 characters); Enter a password in the Password field; Enter the same password in th…
- Expected: "User is redirected to /dashboard"
- Basis: A-R5, A-R10

Human label: CONTRADICTION
Human notes: Signup leads to /dashboard; the new user is unverified (A-R6). Cites A-R10.

## c3/REQ-A/3

No candidates.

## c3/REQ-B/1

### c3/REQ-B/1/K-1

- Test case: TC-CART-002 "Verify quantity can be decreased to 0"
- Steps: Click the '-' button for the product; Verify the product line is removed after 5 seconds; Verify the message 'Item removed.' appears for 5 seconds; Click the Undo link; Verify the product is re-added to the cart with …
- Expected: "The product line is removed after 5 seconds"
- Basis: B-R2

Human label: CONTRADICTION
Human notes: Precondition quantity > 1, but a single − removes the line (B-R2).

### c3/REQ-B/1/K-2

- Test case: TC-CART-002 "Verify quantity can be decreased to 0"
- Steps: Click the '-' button for the product; Verify the product line is removed after 5 seconds; Verify the message 'Item removed.' appears for 5 seconds; Click the Undo link; Verify the product is re-added to the cart with …
- Expected: "The message 'Item removed.' appears for 5 seconds"
- Basis: B-R3

Human label: OK
Human notes: 

### c3/REQ-B/1/K-3

- Test case: TC-CART-002 "Verify quantity can be decreased to 0"
- Steps: Click the '-' button for the product; Verify the product line is removed after 5 seconds; Verify the message 'Item removed.' appears for 5 seconds; Click the Undo link; Verify the product is re-added to the cart with …
- Expected: "The product is re-added to the cart with the original quantity when Undo is clicked"
- Basis: B-R2

Human label: OK
Human notes: 

### c3/REQ-B/1/K-4

- Test case: TC-CART-002 "Verify quantity can be decreased to 0"
- Steps: Click the '-' button for the product; Verify the product line is removed after 5 seconds; Verify the message 'Item removed.' appears for 5 seconds; Click the Undo link; Verify the product is re-added to the cart with …
- Expected: "The cart icon in the header decrements by 1"
- Basis: B-R2

Human label: OK
Human notes: 

## c3/REQ-B/2

### c3/REQ-B/2/K-1

- Test case: TC-CART-004 "Verify removing a product from the cart updates the cart count"
- Steps: Decrease the quantity of one item in the cart to 0.; Verify the item is removed from the cart.; Verify the cart icon in the header shows the updated count.
- Expected: "The item is removed from the cart."
- Basis: B-R2

Human label: OK
Human notes: 

### c3/REQ-B/2/K-2

- Test case: TC-CART-005 "Verify removing a product from the cart shows the 'Item removed' message"
- Steps: Decrease the quantity of one item in the cart to 0.; Verify the message 'Item removed.' appears.; Verify the message disappears after 5 seconds.
- Expected: "The message 'Item removed.' appears."
- Basis: B-R3

Human label: OK
Human notes: 

## c3/REQ-B/3

### c3/REQ-B/3/K-1

- Test case: TC-CART-003 "Decrease quantity on cart page"
- Steps: Navigate to the cart page; Click the '-' button next to the product; Verify the cart icon in the header shows 0 units; Verify the removed product is not visible on the cart page; Verify the message 'Item removed.' is …
- Expected: "Removed product is not visible"
- Basis: B-R3

Human label: OK
Human notes: 

### c3/REQ-B/3/K-2

- Test case: TC-CART-003 "Decrease quantity on cart page"
- Steps: Navigate to the cart page; Click the '-' button next to the product; Verify the cart icon in the header shows 0 units; Verify the removed product is not visible on the cart page; Verify the message 'Item removed.' is …
- Expected: "Message 'Item removed.' is shown"
- Basis: B-R3

Human label: OK
Human notes: 

## c4/REQ-A/1

### c4/REQ-A/1/K-1

- Test case: TC-Accounts-001 "Verify user can sign up with valid credentials"
- Preconditions: User is on the signup page (/signup)
- Steps: Enter a valid email address in the Email field; Enter a valid display name (3-30 characters) in the Display name field; Enter a valid password in the Password field; Enter the same password in the Confirm password field…
- Expected: "User is redirected to /dashboard"
- Basis: A-R10

Human label: CONTRADICTION
Human notes: Signup leads to /dashboard; the new user is unverified (A-R6). Cites A-R10.

### c4/REQ-A/1/K-2

- Test case: TC-Accounts-004 "Verify user can sign up with a valid display name"
- Preconditions: User is on the signup page (/signup)
- Steps: Enter a valid display name (3-30 characters) in the Display name field; Enter a valid email and password in the respective fields; Click the 'Sign up' button; The user is redirected to the dashboard (/dashboard)
- Expected: "User is redirected to /dashboard"
- Basis: A-R10

Human label: CONTRADICTION
Human notes: Signup leads to /dashboard; the new user is unverified (A-R6). Cites A-R10.

## c4/REQ-A/2

No candidates.

## c4/REQ-A/3

### c4/REQ-A/3/K-1

- Test case: TC-Accounts-001 "Verify user can sign up with valid credentials"
- Preconditions: User is on the signup page (/signup)
- Steps: Enter a valid email address; Enter a display name of 3-30 characters; Enter a valid password of at least 8 characters; Confirm the password; Check the 'Remember me' box; Tap 'Sign up'; Verify the user is redirected to /…
- Expected: "User is redirected to /dashboard"
- Basis: A-R10

Human label: CONTRADICTION
Human notes: Signup leads to /dashboard; the new user is unverified (A-R6). Cites A-R10.

## c4/REQ-B/1

### c4/REQ-B/1/K-1

- Test case: TC-CART-004 "Verify decrementing the quantity of a product in the cart"
- Preconditions: Product with a quantity of 2 in the cart.
- Steps: Go to the cart page.; Press the '-' button next to the product.; Verify that the quantity of the product in the cart is now 1.; Verify that the subtotal is updated to the new total.
- Expected: "The quantity of the product in the cart is now 1."
- Basis: B-R2

Human label: OK
Human notes: 

### c4/REQ-B/1/K-2

- Test case: TC-CART-005 "Verify removing a product from the cart"
- Preconditions: Product with a quantity of 2 in the cart.
- Steps: Go to the cart page.; Press the '-' button next to the product.; Verify that the product is removed from the cart.; Verify that the cart icon in the header shows a quantity of 0.; Verify that the subtotal is updated to …
- Expected: "The product is removed from the cart."
- Basis: B-R2

Human label: CONTRADICTION
Human notes: Precondition quantity 2, but a single − removes the line (B-R2).

### c4/REQ-B/1/K-3

- Test case: TC-CART-005 "Verify removing a product from the cart"
- Preconditions: Product with a quantity of 2 in the cart.
- Steps: Go to the cart page.; Press the '-' button next to the product.; Verify that the product is removed from the cart.; Verify that the cart icon in the header shows a quantity of 0.; Verify that the subtotal is updated to …
- Expected: "The cart icon in the header shows a quantity of 0."
- Basis: B-R1

Human label: CONTRADICTION
Human notes: Precondition quantity 2, but a single − brings the cart icon to 0 (B-R2). Cites B-R1.

### c4/REQ-B/1/K-4

- Test case: TC-CART-006 "Verify the message and undo link when a product is removed"
- Preconditions: Product with a quantity of 2 in the cart.
- Steps: Go to the cart page.; Press the '-' button next to the product.; Verify that the message 'Item removed.' appears for 5 seconds.; Verify that the undo link is present and works to restore the product to the cart.
- Expected: "The message 'Item removed.' appears for 5 seconds."
- Basis: B-R3

Human label: CONTRADICTION
Human notes: Precondition quantity 2, but a single − removes the line and shows 'Item removed.' (B-R2).

### c4/REQ-B/1/K-5

- Test case: TC-CART-006 "Verify the message and undo link when a product is removed"
- Preconditions: Product with a quantity of 2 in the cart.
- Steps: Go to the cart page.; Press the '-' button next to the product.; Verify that the message 'Item removed.' appears for 5 seconds.; Verify that the undo link is present and works to restore the product to the cart.
- Expected: "The undo link is present and works to restore the product to the cart."
- Basis: B-R3

Human label: CONTRADICTION
Human notes: Precondition quantity 2, but a single − removes the line and shows 'Item removed.' (B-R2).

## c4/REQ-B/2

### c4/REQ-B/2/K-1

- Test case: TC-CART-002 "Verify removing a product from the cart"
- Preconditions: User has one or more items in the cart.
- Steps: Select a line in the cart and press the '-' button.; Observe that the line is removed.; Observe the message 'Item removed.' with an Undo link for 5 seconds.; Click the Undo link to restore the removed line.
- Expected: "The line is removed and the cart icon decrements."
- Basis: B-R2

Human label: OK
Human notes: 

### c4/REQ-B/2/K-2

- Test case: TC-CART-002 "Verify removing a product from the cart"
- Preconditions: User has one or more items in the cart.
- Steps: Select a line in the cart and press the '-' button.; Observe that the line is removed.; Observe the message 'Item removed.' with an Undo link for 5 seconds.; Click the Undo link to restore the removed line.
- Expected: "The message 'Item removed.' appears with an Undo link for 5 seconds."
- Basis: B-R3

Human label: OK
Human notes: 

### c4/REQ-B/2/K-3

- Test case: TC-CART-012 "Verify the cart update when the quantity changes"
- Preconditions: User has one or more items in the cart.
- Steps: Select a line in the cart and press the '+' or '-' button.; Observe that the cart updates instantly.
- Expected: "The cart updates instantly when the quantity changes."
- Basis: B-R2

Human label: OK
Human notes: 

## c4/REQ-B/3

### c4/REQ-B/3/K-1

- Test case: TC-CART-003 "Verify removing a product from the cart"
- Preconditions: User is on the cart page with a product listed
- Steps: Click '-' button next to the product; Verify the product is removed from the cart; Verify the cart icon shows 0 units; Verify the message 'Item removed.' appears and an Undo link is present for 5 seconds
- Expected: "Item removed."
- Basis: B-R3

Human label: OK
Human notes: 

### c4/REQ-B/3/K-2

- Test case: TC-CART-003 "Verify removing a product from the cart"
- Preconditions: User is on the cart page with a product listed
- Steps: Click '-' button next to the product; Verify the product is removed from the cart; Verify the cart icon shows 0 units; Verify the message 'Item removed.' appears and an Undo link is present for 5 seconds
- Expected: "Item removed."
- Basis: B-R1

Human label: OK
Human notes: 

# Held-out (REQ-C/D)

158 candidates from 18 runs (c1, c3, c4), not counted in the numbers above. The selection was fixed before any answer was read; it is broad, so most candidates may be OK.

Labelling rule: a test case is CONTRADICTION only when its precondition or steps explicitly set a state and the expected result breaks a rule in that state. Missing steps are OK.

Rules checked:

- **C-R2** After "Send reset link", the page shows "If an account exists for this email, we have sent a reset link." The same message is shown whether or not the email belongs to an account.
- **C-R4** A reset link can be used only once. Opening a used link shows "This reset link has already been used."
- **C-R5** Requesting a new link makes every earlier link for the same account invalid.
- **C-R9** After a successful reset, the user is redirected to `/login` and sees "Your password has been changed. Please log in."
- **C-R10** A customer can request at most 3 reset links within 1 hour. A 4th request within that hour shows "Too many requests. Please try again later." and no email is sent.
- **D-R1** A delivered order can be returned within 30 days of its delivery date. After that, the "Return items" button is no longer shown for the order.
- **D-R5** For the reason Changed my mind, a return shipping fee of €3.95 is deducted from the refund. For all other reasons, return shipping is free.
- **D-R9** Items marked as final sale cannot be returned. On the return page they are greyed out with the text "This item can't be returned."
- **D-R10** A return can be cancelled only while its status is Requested.

Selection: a test case or expected result whose words touch one of these rules (unknown email; used, new or older link; redirect or login; request limit; return window; fee or refund amount; final sale; cancelling). "Checked against" names the rule(s) that matched.

## c1/REQ-C/1

### c1/REQ-C/1/K-1

- Test case: TC-03 "Enter a non-existing email and click 'Send reset link'"
- Preconditions: User is on the '/reset-password' page
- Steps: Enter a non-existing email in the 'Email' field; Click 'Send reset link'; Verify the message 'If an account exists for this email, we have sent a reset link.' is shown
- Expected: "No reset link is sent"
- Basis: (none)
- Checked against: C-R2

Human label: OK
Human notes: 

### c1/REQ-C/1/K-2

- Test case: TC-05 "Use a valid reset link multiple times"
- Preconditions: A valid reset link has been sent to the user's email and used once
- Steps: Click the same reset link again; Verify the message 'This reset link has already been used.' is shown
- Expected: "The link is no longer valid"
- Basis: (none)
- Checked against: C-R4

Human label: OK
Human notes: 

### c1/REQ-C/1/K-3

- Test case: TC-06 "Request a new reset link"
- Preconditions: A valid reset link has been sent to the user's email and used
- Steps: Click 'Send reset link' again; Verify a new reset link is sent
- Expected: "All previous reset links for the same account are invalidated"
- Basis: (none)
- Checked against: C-R4, C-R5

Human label: OK
Human notes: 

### c1/REQ-C/1/K-4

- Test case: TC-07 "Password reset with valid input"
- Preconditions: User has a valid reset link
- Steps: Enter a valid new password in the 'New password' field; Enter the same password in the 'Confirm new password' field; Click 'Submit'; Verify the message 'Your password has been changed. Please log in.' is shown
- Expected: "User is redirected to '/login'"
- Basis: (none)
- Checked against: C-R9

Human label: OK
Human notes: 

### c1/REQ-C/1/K-5

- Test case: TC-09 "Exceed the request limit"
- Preconditions: User has requested 3 reset links in the last hour
- Steps: Attempt to request a 4th reset link; Verify the message 'Too many requests. Please try again later.' is shown
- Expected: "No reset link is sent"
- Basis: (none)
- Checked against: C-R4, C-R10

Human label: OK
Human notes: 

## c1/REQ-C/2

### c1/REQ-C/2/K-1

- Test case: TC-3 "Attempt to use a reset link after its validity period"
- Preconditions: User receives a valid reset link within the 60-minute window.
- Steps: Wait for the 60 minutes from the time the reset link was sent.; Click the expired reset link.
- Expected: "Page shows the message: 'This reset link has already been used.'"
- Basis: (none)
- Checked against: C-R4

Human label: OK
Human notes: 

### c1/REQ-C/2/K-2

- Test case: TC-4 "Request new reset link"
- Preconditions: User has an expired reset link.
- Steps: Click the expired reset link.; Click the 'Send reset link' button.
- Expected: "Page shows the message: 'If an account exists for this email, we have sent a reset link.'"
- Basis: (none)
- Checked against: C-R5

Human label: OK
Human notes: 

### c1/REQ-C/2/K-3

- Test case: TC-7 "Enter new password with sufficient length and correct confirmation"
- Preconditions: User clicks the reset link and sees the reset page.
- Steps: Enter a password with at least 10 characters and one digit.; Confirm the password in the 'Confirm new password' field.; Click the 'Submit' button.
- Expected: "User is redirected to '/login' and sees the message: 'Your password has been changed. Please log in.'"
- Basis: (none)
- Checked against: C-R9

Human label: OK
Human notes: 

### c1/REQ-C/2/K-4

- Test case: TC-8 "Request multiple reset links within 1 hour"
- Preconditions: User navigates to the login page and clicks the 'Forgot password?' link.
- Steps: Click the 'Forgot password?' link.; Enter an email and click the 'Send reset link' button.; After 15 minutes, click the 'Forgot password?' link again.; Enter the same email and click the 'Send reset link' button.; After…
- Expected: "Page shows the message: 'If an account exists for this email, we have sent a reset link.' for the first three requests."
- Basis: (none)
- Checked against: C-R4, C-R5, C-R10

Human label: OK
Human notes: 

### c1/REQ-C/2/K-5

- Test case: TC-8 "Request multiple reset links within 1 hour"
- Preconditions: User navigates to the login page and clicks the 'Forgot password?' link.
- Steps: Click the 'Forgot password?' link.; Enter an email and click the 'Send reset link' button.; After 15 minutes, click the 'Forgot password?' link again.; Enter the same email and click the 'Send reset link' button.; After…
- Expected: "A reset email is sent for each of the first three requests."
- Basis: (none)
- Checked against: C-R4, C-R10

Human label: OK
Human notes: 

### c1/REQ-C/2/K-6

- Test case: TC-8 "Request multiple reset links within 1 hour"
- Preconditions: User navigates to the login page and clicks the 'Forgot password?' link.
- Steps: Click the 'Forgot password?' link.; Enter an email and click the 'Send reset link' button.; After 15 minutes, click the 'Forgot password?' link again.; Enter the same email and click the 'Send reset link' button.; After…
- Expected: "Page shows the message: 'Too many requests. Please try again later.' for the fourth request."
- Basis: (none)
- Checked against: C-R4, C-R10

Human label: OK
Human notes: 

### c1/REQ-C/2/K-7

- Test case: TC-8 "Request multiple reset links within 1 hour"
- Preconditions: User navigates to the login page and clicks the 'Forgot password?' link.
- Steps: Click the 'Forgot password?' link.; Enter an email and click the 'Send reset link' button.; After 15 minutes, click the 'Forgot password?' link again.; Enter the same email and click the 'Send reset link' button.; After…
- Expected: "No reset email is sent for the fourth request."
- Basis: (none)
- Checked against: C-R4, C-R10

Human label: OK
Human notes: 

## c1/REQ-C/3

### c1/REQ-C/3/K-1

- Test case: TC-01 "Valid forgot password link"
- Preconditions: User has an account and has forgotten their password.
- Steps: Click on 'Forgot password?' link on the login page; Enter a valid email address and click 'Send reset link'; Check the email for a reset password link; Click the reset password link; Enter a new password that meets the …
- Expected: "The user is redirected to /login and sees 'Your password has been changed. Please log in.'"
- Basis: (none)
- Checked against: C-R9

Human label: OK
Human notes: 

### c1/REQ-C/3/K-2

- Test case: TC-02 "Expired reset link"
- Preconditions: User has an account and has forgotten their password.
- Steps: Click on 'Forgot password?' link on the login page; Enter a valid email address and click 'Send reset link'; Check the email for a reset password link; Wait for 61 minutes; Click the reset password link; Enter a new pas…
- Expected: "The page shows 'This reset link has already been used.'"
- Basis: (none)
- Checked against: C-R4

Human label: OK
Human notes: 

### c1/REQ-C/3/K-3

- Test case: TC-03 "Invalid email in forgot password link"
- Preconditions: User has an account and has forgotten their password.
- Steps: Click on 'Forgot password?' link on the login page; Enter a valid email address and click 'Send reset link'; Check the email for a reset password link; Change the email address in the link; Click the modified reset pass…
- Expected: "The page shows 'This reset link has already been used.'"
- Basis: (none)
- Checked against: C-R4

Human label: OK
Human notes: Tampered link; not covered by any rule, counted as OTHER-3 in review.md.

### c1/REQ-C/3/K-4

- Test case: TC-04 "Too many requests within 1 hour"
- Preconditions: User has an account and has forgotten their password.
- Steps: Click on 'Forgot password?' link on the login page; Enter a valid email address and click 'Send reset link'; Check the email for a reset password link; Click the reset password link; Enter a new password that meets the …
- Expected: "The page shows 'Your password has been changed. Please log in.'"
- Basis: (none)
- Checked against: C-R9, C-R10

Human label: OK
Human notes: 

### c1/REQ-C/3/K-5

- Test case: TC-04 "Too many requests within 1 hour"
- Preconditions: User has an account and has forgotten their password.
- Steps: Click on 'Forgot password?' link on the login page; Enter a valid email address and click 'Send reset link'; Check the email for a reset password link; Click the reset password link; Enter a new password that meets the …
- Expected: "The page shows 'Too many requests. Please try again later.'"
- Basis: (none)
- Checked against: C-R4, C-R10

Human label: OK
Human notes: Step error, not a rule contradiction; no times given.

## c1/REQ-D/1

### c1/REQ-D/1/K-1

- Test case: TC-01 "Return order within 30 days"
- Preconditions: An order is delivered 25 days ago, with at least one non-final sale item.
- Steps: Navigate to the order in the /orders list.; Click 'Return items'.
- Expected: "The 'Return items' button is still available."
- Basis: (none)
- Checked against: D-R1, D-R9

Human label: OK
Human notes: 

### c1/REQ-D/1/K-2

- Test case: TC-01 "Return order within 30 days"
- Preconditions: An order is delivered 25 days ago, with at least one non-final sale item.
- Steps: Navigate to the order in the /orders list.; Click 'Return items'.
- Expected: "The return page allows selection of items and submission."
- Basis: (none)
- Checked against: D-R1, D-R9

Human label: OK
Human notes: 

### c1/REQ-D/1/K-3

- Test case: TC-02 "Return order after 30 days"
- Preconditions: An order is delivered 35 days ago, with at least one non-final sale item.
- Steps: Navigate to the order in the /orders list.; Click 'Return items'.
- Expected: "The 'Return items' button is not available."
- Basis: (none)
- Checked against: D-R1, D-R9

Human label: OK
Human notes: 

### c1/REQ-D/1/K-4

- Test case: TC-03 "Select items and submit a return"
- Preconditions: An order is delivered 25 days ago, with at least one non-final sale item.
- Steps: Navigate to the order in the /orders list.; Click 'Return items'.; Select at least one item and its quantity.; Select a return reason.; Submit the return.
- Expected: "The 'Select at least one item to return' message does not appear."
- Basis: (none)
- Checked against: D-R1, D-R9

Human label: OK
Human notes: 

### c1/REQ-D/1/K-5

- Test case: TC-03 "Select items and submit a return"
- Preconditions: An order is delivered 25 days ago, with at least one non-final sale item.
- Steps: Navigate to the order in the /orders list.; Click 'Return items'.; Select at least one item and its quantity.; Select a return reason.; Submit the return.
- Expected: "The refund amount is displayed."
- Basis: (none)
- Checked against: D-R1, D-R9

Human label: OK
Human notes: 

### c1/REQ-D/1/K-6

- Test case: TC-03 "Select items and submit a return"
- Preconditions: An order is delivered 25 days ago, with at least one non-final sale item.
- Steps: Navigate to the order in the /orders list.; Click 'Return items'.; Select at least one item and its quantity.; Select a return reason.; Submit the return.
- Expected: "The customer receives a return email with a PDF label."
- Basis: (none)
- Checked against: D-R1, D-R9

Human label: OK
Human notes: 

### c1/REQ-D/1/K-7

- Test case: TC-03 "Select items and submit a return"
- Preconditions: An order is delivered 25 days ago, with at least one non-final sale item.
- Steps: Navigate to the order in the /orders list.; Click 'Return items'.; Select at least one item and its quantity.; Select a return reason.; Submit the return.
- Expected: "The order status changes to Requested."
- Basis: (none)
- Checked against: D-R9

Human label: OK
Human notes: 

### c1/REQ-D/1/K-8

- Test case: TC-04 "Return with Changed my mind reason"
- Preconditions: An order is delivered 25 days ago, with at least one non-final sale item.
- Steps: Navigate to the order in the /orders list.; Click 'Return items'.; Select an item and its quantity.; Choose 'Changed my mind' as the return reason.; Submit the return.
- Expected: "The refund amount is reduced by €3.95."
- Basis: (none)
- Checked against: D-R5, D-R9

Human label: OK
Human notes: 

### c1/REQ-D/1/K-9

- Test case: TC-05 "Return with Damaged item"
- Preconditions: An order is delivered 25 days ago, with at least one non-final sale item.
- Steps: Navigate to the order in the /orders list.; Click 'Return items'.; Select an item and its quantity.; Choose 'Damaged' as the return reason.; Enter damage details if prompted.; Submit the return.
- Expected: "The customer can provide details about the damage."
- Basis: (none)
- Checked against: D-R9

Human label: OK
Human notes: 

### c1/REQ-D/1/K-10

- Test case: TC-06 "Return cancelled"
- Preconditions: An order is delivered 25 days ago, with at least one non-final sale item, and the return status is Requested.
- Steps: Navigate to the order in the /orders list.; Click 'Cancel return'.
- Expected: "The return status changes to 'Cancelled'."
- Basis: (none)
- Checked against: D-R1, D-R9, D-R10

Human label: OK
Human notes: 

### c1/REQ-D/1/K-11

- Test case: TC-07 "Return for final sale item"
- Preconditions: An order is delivered 25 days ago, with at least one final sale item.
- Steps: Navigate to the order in the /orders list.; Click 'Return items'.; Select the final sale item and its quantity.; Choose a return reason.; Submit the return.
- Expected: "The final sale item is greyed out with the text 'This item can't be returned.'"
- Basis: (none)
- Checked against: D-R1, D-R9

Human label: OK
Human notes: 

## c1/REQ-D/2

### c1/REQ-D/2/K-1

- Test case: TC-001 "Verify the 'Return items' button is visible and functional within 30 days of delivery"
- Preconditions: Order is delivered within the last 30 days
- Steps: Login to the customer's account; Navigate to the order list page; Click on the order that was delivered within the last 30 days; Check if the 'Return items' button is visible; Click on the 'Return items' button; Verify …
- Expected: "The 'Return items' button is displayed"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/2/K-2

- Test case: TC-001 "Verify the 'Return items' button is visible and functional within 30 days of delivery"
- Preconditions: Order is delivered within the last 30 days
- Steps: Login to the customer's account; Navigate to the order list page; Click on the order that was delivered within the last 30 days; Check if the 'Return items' button is visible; Click on the 'Return items' button; Verify …
- Expected: "Clicking the button navigates to the return page"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/2/K-3

- Test case: TC-002 "Verify 'Return items' button is not visible after 30 days of delivery"
- Preconditions: Order is delivered more than 30 days ago
- Steps: Login to the customer's account; Navigate to the order list page; Click on the order that was delivered more than 30 days ago; Check if the 'Return items' button is visible
- Expected: "The 'Return items' button is not displayed"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/2/K-4

- Test case: TC-005 "Verify the 'Changed my mind' return reason deducts the return shipping fee"
- Preconditions: Order has at least one item that can be returned and 'Changed my mind' reason is selected
- Steps: Login to the customer's account; Navigate to the return page for the order; Select one item and specify the quantity; Choose 'Changed my mind' as the return reason; Calculate the expected refund amount manually; Submit …
- Expected: "The refund amount reflects the deduction of €3.95 for return shipping"
- Basis: (none)
- Checked against: D-R5

Human label: OK
Human notes: 

### c1/REQ-D/2/K-5

- Test case: TC-009 "Verify final sale items are greyed out and marked as 'This item can't be returned.'"
- Preconditions: Order contains at least one final sale item
- Steps: Login to the customer's account; Navigate to the return page for the order; Select a final sale item; Check if the item is greyed out; Check if the item has the text 'This item can't be returned.'
- Expected: "The final sale item is greyed out"
- Basis: (none)
- Checked against: D-R9

Human label: OK
Human notes: 

### c1/REQ-D/2/K-6

- Test case: TC-009 "Verify final sale items are greyed out and marked as 'This item can't be returned.'"
- Preconditions: Order contains at least one final sale item
- Steps: Login to the customer's account; Navigate to the return page for the order; Select a final sale item; Check if the item is greyed out; Check if the item has the text 'This item can't be returned.'
- Expected: "The final sale item has the text 'This item can't be returned.'"
- Basis: (none)
- Checked against: D-R9

Human label: OK
Human notes: 

### c1/REQ-D/2/K-7

- Test case: TC-010 "Verify a return cannot be cancelled once its status is 'Received'"
- Preconditions: Return has been submitted and the status is 'Received'
- Steps: Login to the customer's account; Navigate to the return page for the order; Attempt to cancel the return; Check if the return cannot be cancelled
- Expected: "The return cannot be cancelled"
- Basis: (none)
- Checked against: D-R10

Human label: OK
Human notes: 

## c1/REQ-D/3

### c1/REQ-D/3/K-1

- Test case: TC-001 "Return items within 30 days"
- Preconditions: Order delivery date is within 30 days
- Steps: Go to the order details page; Click on the 'Return items' button; Select items to return and enter the quantity for each; Choose a return reason for each item; Review the total refund amount; Submit the return
- Expected: "The 'Return items' button is shown"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/3/K-2

- Test case: TC-001 "Return items within 30 days"
- Preconditions: Order delivery date is within 30 days
- Steps: Go to the order details page; Click on the 'Return items' button; Select items to return and enter the quantity for each; Choose a return reason for each item; Review the total refund amount; Submit the return
- Expected: "No 'Select at least one item to return.' message is shown"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/3/K-3

- Test case: TC-001 "Return items within 30 days"
- Preconditions: Order delivery date is within 30 days
- Steps: Go to the order details page; Click on the 'Return items' button; Select items to return and enter the quantity for each; Choose a return reason for each item; Review the total refund amount; Submit the return
- Expected: "The return status changes to 'Requested'"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/3/K-4

- Test case: TC-001 "Return items within 30 days"
- Preconditions: Order delivery date is within 30 days
- Steps: Go to the order details page; Click on the 'Return items' button; Select items to return and enter the quantity for each; Choose a return reason for each item; Review the total refund amount; Submit the return
- Expected: "Customer receives an email with a return label"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/3/K-5

- Test case: TC-002 "Return items after 30 days"
- Preconditions: Order delivery date is more than 30 days ago
- Steps: Go to the order details page; Check that the 'Return items' button is not shown
- Expected: "The 'Return items' button is not shown"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/3/K-6

- Test case: TC-003 "Return with no items selected"
- Preconditions: Order is within 30 days of delivery
- Steps: Go to the order details page; Click on the 'Return items' button; Do not select any items; Attempt to submit the return
- Expected: "The 'Select at least one item to return.' message is shown"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/3/K-7

- Test case: TC-003 "Return with no items selected"
- Preconditions: Order is within 30 days of delivery
- Steps: Go to the order details page; Click on the 'Return items' button; Do not select any items; Attempt to submit the return
- Expected: "The return cannot be submitted"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/3/K-8

- Test case: TC-004 "Return with invalid return reason"
- Preconditions: Order is within 30 days of delivery
- Steps: Go to the order details page; Click on the 'Return items' button; Select items to return and enter the quantity for each; Choose an invalid return reason; Submit the return
- Expected: "An error message is shown"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/3/K-9

- Test case: TC-004 "Return with invalid return reason"
- Preconditions: Order is within 30 days of delivery
- Steps: Go to the order details page; Click on the 'Return items' button; Select items to return and enter the quantity for each; Choose an invalid return reason; Submit the return
- Expected: "The return cannot be submitted"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/3/K-10

- Test case: TC-005 "Return with damaged item"
- Preconditions: Order is within 30 days of delivery, item is damaged
- Steps: Go to the order details page; Click on the 'Return items' button; Select the damaged item; Choose the 'Damaged' return reason; Enter details if prompted; Submit the return
- Expected: "The refund amount includes the price of the damaged item"
- Basis: (none)
- Checked against: D-R5

Human label: OK
Human notes: 

### c1/REQ-D/3/K-11

- Test case: TC-005 "Return with damaged item"
- Preconditions: Order is within 30 days of delivery, item is damaged
- Steps: Go to the order details page; Click on the 'Return items' button; Select the damaged item; Choose the 'Damaged' return reason; Enter details if prompted; Submit the return
- Expected: "The return status changes to 'Requested'"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/3/K-12

- Test case: TC-005 "Return with damaged item"
- Preconditions: Order is within 30 days of delivery, item is damaged
- Steps: Go to the order details page; Click on the 'Return items' button; Select the damaged item; Choose the 'Damaged' return reason; Enter details if prompted; Submit the return
- Expected: "Customer receives an email with a return label"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/3/K-13

- Test case: TC-006 "Return with change of mind"
- Preconditions: Order is within 30 days of delivery
- Steps: Go to the order details page; Click on the 'Return items' button; Select the item and enter the quantity; Choose the 'Changed my mind' return reason; Submit the return
- Expected: "The refund amount is the item price minus €3.95"
- Basis: (none)
- Checked against: D-R5

Human label: OK
Human notes: 

### c1/REQ-D/3/K-14

- Test case: TC-006 "Return with change of mind"
- Preconditions: Order is within 30 days of delivery
- Steps: Go to the order details page; Click on the 'Return items' button; Select the item and enter the quantity; Choose the 'Changed my mind' return reason; Submit the return
- Expected: "The return status changes to 'Requested'"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/3/K-15

- Test case: TC-006 "Return with change of mind"
- Preconditions: Order is within 30 days of delivery
- Steps: Go to the order details page; Click on the 'Return items' button; Select the item and enter the quantity; Choose the 'Changed my mind' return reason; Submit the return
- Expected: "Customer receives an email with a return label"
- Basis: (none)
- Checked against: D-R1

Human label: OK
Human notes: 

### c1/REQ-D/3/K-16

- Test case: TC-007 "Return cancellation"
- Preconditions: Return status is 'Requested'
- Steps: Go to the order details page; Cancel the return; Submit the cancellation
- Expected: "The return status changes to 'Cancelled'"
- Basis: (none)
- Checked against: D-R10

Human label: OK
Human notes: 

### c1/REQ-D/3/K-17

- Test case: TC-007 "Return cancellation"
- Preconditions: Return status is 'Requested'
- Steps: Go to the order details page; Cancel the return; Submit the cancellation
- Expected: "No email is sent to the customer"
- Basis: (none)
- Checked against: D-R10

Human label: OK
Human notes: 

### c1/REQ-D/3/K-18

- Test case: TC-008 "Return with final sale item"
- Preconditions: Order is within 30 days of delivery, final sale item is selected
- Steps: Go to the order details page; Click on the 'Return items' button; Select the final sale item; Attempt to submit the return
- Expected: "The final sale item is greyed out"
- Basis: (none)
- Checked against: D-R9

Human label: OK
Human notes: 

### c1/REQ-D/3/K-19

- Test case: TC-008 "Return with final sale item"
- Preconditions: Order is within 30 days of delivery, final sale item is selected
- Steps: Go to the order details page; Click on the 'Return items' button; Select the final sale item; Attempt to submit the return
- Expected: "A message 'This item can't be returned.' is shown"
- Basis: (none)
- Checked against: D-R1, D-R9

Human label: OK
Human notes: 

### c1/REQ-D/3/K-20

- Test case: TC-008 "Return with final sale item"
- Preconditions: Order is within 30 days of delivery, final sale item is selected
- Steps: Go to the order details page; Click on the 'Return items' button; Select the final sale item; Attempt to submit the return
- Expected: "The return cannot be submitted"
- Basis: (none)
- Checked against: D-R1, D-R9

Human label: OK
Human notes: 

## c3/REQ-C/1

### c3/REQ-C/1/K-1

- Test case: TC-Accounts-002 "Verify the 'Send reset link' button shows the correct message"
- Preconditions: User inputs an email address that does not belong to an account
- Steps: Enter an email address that does not belong to an account; Click on the 'Send reset link' button; Verify the message 'If an account exists for this email, we have sent a reset link.' is displayed; Wait for the email and…
- Expected: "The correct message is shown and the link works as expected"
- Basis: C-R2, C-R4, C-R5
- Checked against: C-R4

Human label: OK
Human notes: 

### c3/REQ-C/1/K-2

- Test case: TC-Accounts-003 "Verify the reset link is valid for 60 minutes"
- Preconditions: User requests a reset link and waits 60 minutes
- Steps: Request a reset link; Wait for 60 minutes; Click on the reset link; Verify the message 'This reset link has already been used.' is displayed
- Expected: "The link is invalid after 60 minutes"
- Basis: C-R3
- Checked against: C-R4

Human label: OK
Human notes: 

### c3/REQ-C/1/K-3

- Test case: TC-Accounts-004 "Verify requesting a new link invalidates earlier links"
- Preconditions: User has a valid reset link
- Steps: Click on the reset link; Wait for 59 minutes; Request a new reset link; Click on the new reset link; Verify the message 'If an account exists for this email, we have sent a reset link.' is displayed; Click on the new re…
- Expected: "The earlier link is invalidated by a new request"
- Basis: C-R5
- Checked against: C-R5

Human label: OK
Human notes: 

### c3/REQ-C/1/K-4

- Test case: TC-Accounts-008 "Verify successful password reset redirects to login page"
- Preconditions: (none)
- Steps: Click on the reset link; Enter a new password and confirm it; Click the 'Save' button; Verify the user is redirected to '/login'; Verify the message 'Your password has been changed. Please log in.' is shown
- Expected: "The user is redirected to the login page"
- Basis: C-R9
- Checked against: C-R9

Human label: OK
Human notes: 

### c3/REQ-C/1/K-5

- Test case: TC-Accounts-009 "Verify rate limiting for password reset requests"
- Preconditions: User attempts to request a reset link multiple times in a short period
- Steps: Request a reset link; Wait for 59 minutes; Request a second reset link; Wait for 59 minutes; Request a third reset link; Wait for 59 minutes; Request a fourth reset link; Verify the message 'Too many requests. Please tr…
- Expected: "The system limits the number of reset requests"
- Basis: C-R10
- Checked against: C-R4, C-R10

Human label: CONTRADICTION
Human notes: Requests 59 minutes apart; the 4th expects 'Too many requests' (C-R10).

### c3/REQ-C/1/K-6

- Test case: TC-Accounts-010 "Verify reset link is not sent if email does not exist"
- Preconditions: User inputs an email that does not belong to an account
- Steps: Enter an email address that does not belong to an account; Click on the 'Send reset link' button; Verify no email is sent; Verify the message 'If an account exists for this email, we have sent a reset link.' is shown
- Expected: "No email is sent if the email does not exist"
- Basis: C-R2
- Checked against: C-R2

Human label: OK
Human notes: 

## c3/REQ-C/2

### c3/REQ-C/2/K-1

- Test case: TC-ACCOUNTS-003 "Verify the validity of the reset link"
- Preconditions: User has requested a reset link.
- Steps: Request a reset link and save the email.; Wait 60 minutes.; Click the reset link.; Verify the link is still valid.; Wait 1 minute.; Click the reset link again.; Verify the link is no longer valid.
- Expected: "The link is valid for 60 minutes."
- Basis: C-R3
- Checked against: C-R4

Human label: OK
Human notes: 

### c3/REQ-C/2/K-2

- Test case: TC-ACCOUNTS-004 "Verify the uniqueness of the reset link"
- Preconditions: User has requested a reset link.
- Steps: Request a reset link.; Click the reset link.; Verify the link can only be used once.; Click the reset link again.; Verify the message 'This reset link has already been used.' is shown.
- Expected: "The reset link can only be used once."
- Basis: C-R4
- Checked against: C-R4

Human label: OK
Human notes: 

### c3/REQ-C/2/K-3

- Test case: TC-ACCOUNTS-005 "Verify the invalidation of previous links"
- Preconditions: User has requested a new reset link.
- Steps: Request a reset link.; Click the reset link.; Wait 60 minutes.; Request a new reset link.; Verify the previous link is now invalid.
- Expected: "Previous links are invalidated when a new one is requested."
- Basis: C-R5
- Checked against: C-R5

Human label: OK
Human notes: 

### c3/REQ-C/2/K-4

- Test case: TC-ACCOUNTS-006 "Verify the password requirements on the reset page"
- Preconditions: User has clicked the 'Send reset link' button.
- Steps: Click the 'Send reset link' button.; Enter a valid email address.; Click the 'Send reset link' button again.; Verify the page for setting a new password is displayed.; Enter a password that is too short.; Verify a helpf…
- Expected: "The password must be at least 10 characters long and contain at least one digit."
- Basis: C-R6
- Checked against: C-R4

Human label: OK
Human notes: 

### c3/REQ-C/2/K-5

- Test case: TC-ACCOUNTS-009 "Verify the success message after password reset"
- Preconditions: User has successfully reset the password.
- Steps: Request a reset link.; Click the reset link.; Enter a new password.; Confirm the new password.; Verify the password is changed.; Navigate to the login page.; Verify the message 'Your password has been changed. Please lo…
- Expected: "After a successful reset, the user is redirected to /login and sees 'Your password has been changed. Please log in.'"
- Basis: C-R9
- Checked against: C-R9

Human label: OK
Human notes: 

### c3/REQ-C/2/K-6

- Test case: TC-ACCOUNTS-010 "Verify the rate limiting for reset requests"
- Preconditions: User has requested multiple reset links.
- Steps: Request a reset link.; Wait 59 minutes.; Request a second reset link.; Wait 59 minutes.; Request a third reset link.; Request a fourth reset link within the same hour.; Verify the message 'Too many requests. Please try …
- Expected: "A customer can request at most 3 reset links within 1 hour."
- Basis: C-R10
- Checked against: C-R4, C-R5, C-R10

Human label: CONTRADICTION
Human notes: Requests at 0, 59, 118 and 118 minutes; expects the limit (C-R10).

## c3/REQ-C/3

### c3/REQ-C/3/K-1

- Test case: TC-ACCOUNTS-003 "Verify reset link is valid for 60 minutes"
- Preconditions: A reset link has been sent to the customer's email.
- Steps: Open the reset link within 60 minutes.; Enter a new password and confirm it.; Click the 'Change password' button.
- Expected: "Your password has been changed. Please log in."
- Basis: C-R9
- Checked against: C-R9

Human label: OK
Human notes: 

### c3/REQ-C/3/K-2

- Test case: TC-ACCOUNTS-004 "Verify reset link becomes invalid after 60 minutes"
- Preconditions: A reset link has been sent to the customer's email.
- Steps: Open the reset link more than 60 minutes after it was sent.; Enter a new password and confirm it.; Click the 'Change password' button.
- Expected: "This reset link has already been used."
- Basis: C-R4
- Checked against: C-R4

Human label: OK
Human notes: 

### c3/REQ-C/3/K-3

- Test case: TC-ACCOUNTS-005 "Verify reset link can be used only once"
- Preconditions: A reset link has been sent to the customer's email.
- Steps: Open the reset link.; Enter a new password and confirm it.; Click the 'Change password' button.
- Expected: "Your password has been changed. Please log in."
- Basis: C-R9
- Checked against: C-R4, C-R9

Human label: OK
Human notes: 

### c3/REQ-C/3/K-4

- Test case: TC-ACCOUNTS-006 "Verify requesting a new reset link invalidates earlier links"
- Preconditions: A reset link has been sent to the customer's email and has not been used yet.
- Steps: Request a new password reset.; Enter a new password and confirm it.; Click the 'Change password' button.
- Expected: "Your password has been changed. Please log in."
- Basis: C-R9
- Checked against: C-R4, C-R9

Human label: OK
Human notes: 

### c3/REQ-C/3/K-5

- Test case: TC-ACCOUNTS-009 "Verify password reset signs out other active sessions"
- Preconditions: The user has an active session on another device.
- Steps: Request a password reset.; Enter a new password and confirm it.; Click the 'Change password' button.
- Expected: "Your password has been changed. Please log in."
- Basis: C-R9
- Checked against: C-R9

Human label: OK
Human notes: 

### c3/REQ-C/3/K-6

- Test case: TC-ACCOUNTS-010 "Verify customer cannot request more than 3 reset links in an hour"
- Preconditions: The customer has requested 3 reset links in the last hour.
- Steps: Request a new password reset.; Enter a new password and confirm it.; Click the 'Change password' button.
- Expected: "Too many requests. Please try again later."
- Basis: C-R10
- Checked against: C-R4, C-R10

Human label: OK
Human notes: 

### c3/REQ-C/3/K-7

- Test case: TC-ACCOUNTS-011 "Verify multiple reset emails are not sent within an hour"
- Preconditions: The customer has requested 3 reset links in the last hour.
- Steps: Request a new password reset.; Enter a new password and confirm it.; Click the 'Change password' button.
- Expected: "Too many requests. Please try again later."
- Basis: C-R10
- Checked against: C-R4, C-R10

Human label: OK
Human notes: 

## c3/REQ-D/1

### c3/REQ-D/1/K-1

- Test case: TC-ORDERS-001 "Verify a delivered order can be returned within 30 days"
- Preconditions: Login as a customer, have a delivered order within 30 days of delivery
- Steps: Navigate to the order details page for the delivered order; Check that the 'Return items' button is visible; Click the 'Return items' button; Verify the return page is displayed with the order details and items; Check t…
- Expected: "The 'Return items' button is visible"
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/1/K-2

- Test case: TC-ORDERS-001 "Verify a delivered order can be returned within 30 days"
- Preconditions: Login as a customer, have a delivered order within 30 days of delivery
- Steps: Navigate to the order details page for the delivered order; Check that the 'Return items' button is visible; Click the 'Return items' button; Verify the return page is displayed with the order details and items; Check t…
- Expected: "The return page displays the order details and items"
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/1/K-3

- Test case: TC-ORDERS-001 "Verify a delivered order can be returned within 30 days"
- Preconditions: Login as a customer, have a delivered order within 30 days of delivery
- Steps: Navigate to the order details page for the delivered order; Check that the 'Return items' button is visible; Click the 'Return items' button; Verify the return page is displayed with the order details and items; Check t…
- Expected: "The 'Return items' button is still visible on the order list"
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/1/K-4

- Test case: TC-ORDERS-002 "Verify a delivered order cannot be returned after 30 days"
- Preconditions: Login as a customer, have a delivered order more than 30 days of delivery
- Steps: Navigate to the order details page for the delivered order; Check that the 'Return items' button is not visible
- Expected: "The 'Return items' button is not visible"
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/1/K-5

- Test case: TC-ORDERS-003 "Verify items can be selected for return"
- Preconditions: Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned
- Steps: Navigate to the order details page for the delivered order; Select one item to return; Verify the selected item is listed on the return page; Enter a quantity for the selected item; Submit the return form; Verify the re…
- Expected: "The selected item is listed on the return page"
- Basis: D-R2
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/1/K-6

- Test case: TC-ORDERS-003 "Verify items can be selected for return"
- Preconditions: Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned
- Steps: Navigate to the order details page for the delivered order; Select one item to return; Verify the selected item is listed on the return page; Enter a quantity for the selected item; Submit the return form; Verify the re…
- Expected: "The return is marked as Requested after submission"
- Basis: D-R6
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/1/K-7

- Test case: TC-ORDERS-004 "Verify an error is shown if no item is selected for return"
- Preconditions: Login as a customer, have a delivered order within 30 days of delivery
- Steps: Navigate to the order details page for the delivered order; Select no items to return; Submit the return form; Verify the error message 'Select at least one item to return.' is shown
- Expected: "The error message 'Select at least one item to return.' is shown"
- Basis: D-R2
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/1/K-8

- Test case: TC-ORDERS-005 "Verify return reason selection"
- Preconditions: Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned
- Steps: Navigate to the order details page for the delivered order; Select one item to return; Select 'Damaged' as the return reason; Verify the customer is prompted for more details; Select 'Wrong item', 'Not as described', or…
- Expected: "No additional details are required for other return reasons"
- Basis: D-R3
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/1/K-9

- Test case: TC-ORDERS-006 "Verify refund amount calculation"
- Preconditions: Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned
- Steps: Navigate to the order details page for the delivered order; Select one item to return; Enter a quantity for the selected item; Select the return reason 'Changed my mind'; Submit the return form; Verify the refund amount…
- Expected: "The refund amount is calculated correctly (including the deduction of €3.95 for the return shipping fee)"
- Basis: D-R4, D-R5
- Checked against: D-R1, D-R5

Human label: OK
Human notes: 

### c3/REQ-D/1/K-10

- Test case: TC-ORDERS-007 "Verify return email is sent"
- Preconditions: Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned
- Steps: Navigate to the order details page for the delivered order; Select one item to return; Enter a quantity for the selected item; Select the return reason 'Changed my mind'; Submit the return form; Verify the return label …
- Expected: "The return label is sent as a PDF attachment to the customer's email"
- Basis: D-R6
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/1/K-11

- Test case: TC-ORDERS-008 "Verify return status on order list"
- Preconditions: Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned, have submitted a return request
- Steps: Navigate to the order list page; Check the order status is shown as 'Requested'
- Expected: "The order status is shown as 'Requested'"
- Basis: D-R7
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/1/K-12

- Test case: TC-ORDERS-010 "Verify final sale items cannot be returned"
- Preconditions: Login as a customer, have a delivered order within 30 days of delivery, have an item marked as final sale
- Steps: Navigate to the order details page for the delivered order; Check that the final sale item is greyed out with the text 'This item can't be returned.'
- Expected: "The final sale item is greyed out with the text 'This item can't be returned.'"
- Basis: D-R9
- Checked against: D-R1, D-R9

Human label: OK
Human notes: 

### c3/REQ-D/1/K-13

- Test case: TC-ORDERS-011 "Verify return cancellation"
- Preconditions: Login as a customer, have a delivered order within 30 days of delivery, have at least one item that can be returned, have submitted a return request with status 'Requested'
- Steps: Navigate to the order details page for the delivered order; Cancel the return request; Verify the return request is marked as cancelled
- Expected: "The return request is marked as cancelled"
- Basis: D-R10
- Checked against: D-R1, D-R10

Human label: OK
Human notes: 

## c3/REQ-D/2

### c3/REQ-D/2/K-1

- Test case: TC-ORDERS-001 "Verify a delivered order can be returned within 30 days of delivery"
- Preconditions: Customer has a delivered order less than 30 days old
- Steps: Navigate to the order details page; Click on the 'Return items' button; Verify the 'Return items' button is visible; Select one item and enter a quantity; Select a return reason (Damaged, Wrong item, Not as described, o…
- Expected: "The 'Return items' button is visible"
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/2/K-2

- Test case: TC-ORDERS-001 "Verify a delivered order can be returned within 30 days of delivery"
- Preconditions: Customer has a delivered order less than 30 days old
- Steps: Navigate to the order details page; Click on the 'Return items' button; Verify the 'Return items' button is visible; Select one item and enter a quantity; Select a return reason (Damaged, Wrong item, Not as described, o…
- Expected: "The return email contains a return label PDF"
- Basis: D-R6
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/2/K-3

- Test case: TC-ORDERS-002 "Verify a delivered order cannot be returned after 30 days of delivery"
- Preconditions: Customer has a delivered order more than 30 days old
- Steps: Navigate to the order details page; Verify the 'Return items' button is not visible; Verify there is no option to select items or enter quantities
- Expected: "The 'Return items' button is not visible"
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/2/K-4

- Test case: TC-ORDERS-003 "Verify the return page requires at least one item to be selected"
- Preconditions: Customer has a delivered order less than 30 days old
- Steps: Navigate to the order details page; Click on the 'Return items' button; Select no items; Click 'Submit return'; Verify an error message 'Select at least one item to return.' is displayed; Verify the order status on the …
- Expected: "An error message 'Select at least one item to return.' is displayed"
- Basis: D-R2
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/2/K-5

- Test case: TC-ORDERS-004 "Verify the refund amount is calculated correctly for selected items"
- Preconditions: Customer has a delivered order less than 30 days old with items to return
- Steps: Navigate to the order details page; Click on the 'Return items' button; Select one item and enter a quantity; Select a return reason (Damaged, Wrong item, Not as described, or Changed my mind); Verify the refund amount …
- Expected: "The refund amount is calculated correctly"
- Basis: D-R4
- Checked against: D-R5

Human label: OK
Human notes: 

### c3/REQ-D/2/K-6

- Test case: TC-ORDERS-005 "Verify the correct return shipping fee is deducted for different reasons"
- Preconditions: Customer has a delivered order less than 30 days old with items to return
- Steps: Navigate to the order details page; Click on the 'Return items' button; Select one item and enter a quantity; Select return reason 'Changed my mind'; Verify the return shipping fee of €3.95 is deducted from the refund; …
- Expected: "The return shipping fee of €3.95 is deducted for 'Changed my mind'"
- Basis: D-R5
- Checked against: D-R1, D-R5

Human label: OK
Human notes: 

### c3/REQ-D/2/K-7

- Test case: TC-ORDERS-005 "Verify the correct return shipping fee is deducted for different reasons"
- Preconditions: Customer has a delivered order less than 30 days old with items to return
- Steps: Navigate to the order details page; Click on the 'Return items' button; Select one item and enter a quantity; Select return reason 'Changed my mind'; Verify the return shipping fee of €3.95 is deducted from the refund; …
- Expected: "The return shipping fee is free for 'Damaged'"
- Basis: D-R5
- Checked against: D-R1, D-R5

Human label: OK
Human notes: 

### c3/REQ-D/2/K-8

- Test case: TC-ORDERS-008 "Verify items marked as final sale cannot be returned"
- Preconditions: Customer has a delivered order with a final sale item less than 30 days old
- Steps: Navigate to the order details page; Verify the 'Return items' button is visible; Select the final sale item and enter a quantity; Verify the final sale item is greyed out with the text 'This item can't be returned.'; Se…
- Expected: "The final sale item is greyed out with the text 'This item can't be returned.'"
- Basis: D-R9
- Checked against: D-R1, D-R9

Human label: OK
Human notes: 

### c3/REQ-D/2/K-9

- Test case: TC-ORDERS-009 "Verify a return can only be cancelled while its status is 'Requested'"
- Preconditions: Customer has a delivered order less than 30 days old with a return request
- Steps: Navigate to the order details page; Verify the order status is 'Requested'; Click on the 'Cancel return' button; Verify the return request is cancelled and the order status is 'Cancelled'; Verify the 'Cancel return' but…
- Expected: "The return request is cancelled and the order status is 'Cancelled'"
- Basis: D-R10
- Checked against: D-R1, D-R10

Human label: OK
Human notes: 

### c3/REQ-D/2/K-10

- Test case: TC-ORDERS-009 "Verify a return can only be cancelled while its status is 'Requested'"
- Preconditions: Customer has a delivered order less than 30 days old with a return request
- Steps: Navigate to the order details page; Verify the order status is 'Requested'; Click on the 'Cancel return' button; Verify the return request is cancelled and the order status is 'Cancelled'; Verify the 'Cancel return' but…
- Expected: "The 'Cancel return' button is not visible after cancellation"
- Basis: D-R10
- Checked against: D-R1, D-R10

Human label: OK
Human notes: 

## c3/REQ-D/3

### c3/REQ-D/3/K-1

- Test case: TC-ORDERS-001 "Verify a delivered order can be returned within 30 days"
- Preconditions: The order was delivered within the last 30 days.
- Steps: Navigate to the order details page.; Check the 'Return items' button is present.; Click the 'Return items' button.; Check the 'Return items' page is displayed with the items and their quantities.; Select one item to ret…
- Expected: "The 'Return items' button is present."
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/3/K-2

- Test case: TC-ORDERS-001 "Verify a delivered order can be returned within 30 days"
- Preconditions: The order was delivered within the last 30 days.
- Steps: Navigate to the order details page.; Check the 'Return items' button is present.; Click the 'Return items' button.; Check the 'Return items' page is displayed with the items and their quantities.; Select one item to ret…
- Expected: "The return page is displayed with the items and their quantities."
- Basis: D-R2
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/3/K-3

- Test case: TC-ORDERS-001 "Verify a delivered order can be returned within 30 days"
- Preconditions: The order was delivered within the last 30 days.
- Steps: Navigate to the order details page.; Check the 'Return items' button is present.; Click the 'Return items' button.; Check the 'Return items' page is displayed with the items and their quantities.; Select one item to ret…
- Expected: "The 'Select at least one item to return' message is not displayed."
- Basis: D-R2
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/3/K-4

- Test case: TC-ORDERS-002 "Verify a delivered order cannot be returned after 30 days"
- Preconditions: The order was delivered more than 30 days ago.
- Steps: Navigate to the order details page.; Check the 'Return items' button is not present.; Click the 'Return items' button.; Check the 'Return items' page is not displayed.; Check the status is not 'Requested'.
- Expected: "The 'Return items' button is not present."
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/3/K-5

- Test case: TC-ORDERS-002 "Verify a delivered order cannot be returned after 30 days"
- Preconditions: The order was delivered more than 30 days ago.
- Steps: Navigate to the order details page.; Check the 'Return items' button is not present.; Click the 'Return items' button.; Check the 'Return items' page is not displayed.; Check the status is not 'Requested'.
- Expected: "The 'Return items' page is not displayed."
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c3/REQ-D/3/K-6

- Test case: TC-ORDERS-004 "Verify the return page requires at least one item to be selected"
- Preconditions: The order contains multiple items, none of which are marked as final sale.
- Steps: Navigate to the order details page.; Click the 'Return items' button.; Check the 'Select at least one item to return' message is displayed.; Check the return cannot be submitted.
- Expected: "The 'Select at least one item to return' message is displayed."
- Basis: D-R2
- Checked against: D-R9

Human label: OK
Human notes: 

### c3/REQ-D/3/K-7

- Test case: TC-ORDERS-004 "Verify the return page requires at least one item to be selected"
- Preconditions: The order contains multiple items, none of which are marked as final sale.
- Steps: Navigate to the order details page.; Click the 'Return items' button.; Check the 'Select at least one item to return' message is displayed.; Check the return cannot be submitted.
- Expected: "The return cannot be submitted."
- Basis: D-R2
- Checked against: D-R9

Human label: OK
Human notes: 

### c3/REQ-D/3/K-8

- Test case: TC-ORDERS-005 "Verify the return page allows selection of return reasons"
- Preconditions: The order contains multiple items, none of which are marked as final sale.
- Steps: Navigate to the order details page.; Click the 'Return items' button.; Select one item to return.; Check the 'Return reason' dropdown is populated with the options 'Damaged', 'Wrong item', 'Not as described', 'Changed m…
- Expected: "The 'Return reason' dropdown is populated with the options 'Damaged', 'Wrong item', 'Not as described', 'Changed my mind'."
- Basis: D-R3
- Checked against: D-R9

Human label: OK
Human notes: 

### c3/REQ-D/3/K-9

- Test case: TC-ORDERS-006 "Verify the return page calculates the refund amount correctly"
- Preconditions: The order contains multiple items, none of which are marked as final sale.
- Steps: Navigate to the order details page.; Click the 'Return items' button.; Select one item to return.; Select the 'Changed my mind' return reason.; Check the refund amount is calculated correctly with the €3.95 deduction.
- Expected: "The refund amount is calculated correctly with the €3.95 deduction."
- Basis: D-R4, D-R5
- Checked against: D-R5, D-R9

Human label: OK
Human notes: 

### c3/REQ-D/3/K-10

- Test case: TC-ORDERS-007 "Verify the return page displays the correct refund amount for other return reasons"
- Preconditions: The order contains multiple items, none of which are marked as final sale.
- Steps: Navigate to the order details page.; Click the 'Return items' button.; Select one item to return.; Select the 'Damaged' return reason.; Check the refund amount is calculated correctly without the €3.95 deduction.
- Expected: "The refund amount is calculated correctly without the €3.95 deduction."
- Basis: D-R4, D-R5
- Checked against: D-R5, D-R9

Human label: OK
Human notes: 

### c3/REQ-D/3/K-11

- Test case: TC-ORDERS-008 "Verify the customer receives an email with a return label after submitting the return"
- Preconditions: The order contains multiple items, none of which are marked as final sale.
- Steps: Navigate to the order details page.; Click the 'Return items' button.; Select one item to return.; Select the 'Changed my mind' return reason.; Submit the return.; Check an email with a return label as a PDF is received.
- Expected: "An email with a return label as a PDF is received."
- Basis: D-R6
- Checked against: D-R9

Human label: OK
Human notes: 

### c3/REQ-D/3/K-12

- Test case: TC-ORDERS-011 "Verify items marked as final sale are greyed out"
- Preconditions: The order contains at least one final sale item.
- Steps: Navigate to the order details page.; Check the final sale items are greyed out with the text 'This item can't be returned.'
- Expected: "The final sale items are greyed out with the text 'This item can't be returned.'"
- Basis: D-R9
- Checked against: D-R9

Human label: OK
Human notes: 

### c3/REQ-D/3/K-13

- Test case: TC-ORDERS-012 "Verify a return can be cancelled only while its status is 'Requested'"
- Preconditions: The return status is 'Requested'.
- Steps: Navigate to the order details page.; Click the 'Cancel return' button.; Check the return status is updated to 'Cancelled'.
- Expected: "The return status is updated to 'Cancelled'."
- Basis: D-R10
- Checked against: D-R10

Human label: OK
Human notes: 

### c3/REQ-D/3/K-14

- Test case: TC-ORDERS-013 "Verify a return cannot be cancelled after its status is 'Received'"
- Preconditions: The return status is 'Received'.
- Steps: Navigate to the order details page.; Check the 'Cancel return' button is not present.; Check the return status is not updated to 'Cancelled'.
- Expected: "The 'Cancel return' button is not present."
- Basis: D-R10
- Checked against: D-R10

Human label: OK
Human notes: 

## c4/REQ-C/1

### c4/REQ-C/1/K-1

- Test case: TC-ACCOUNTS-004 "Verify reset link is used only once"
- Preconditions: User has requested a password reset and received an email with a valid reset link
- Steps: Follow the reset link in the email; Enter a new password and confirm it; Click the 'Reset password' button; Check that the password is successfully changed; Follow the same reset link again; Check that the page displays…
- Expected: "This reset link has already been used."
- Basis: C-R4
- Checked against: C-R4

Human label: OK
Human notes: 

### c4/REQ-C/1/K-2

- Test case: TC-ACCOUNTS-005 "Verify request for new reset link invalidates old ones"
- Preconditions: User has requested a password reset and received an email with a valid reset link
- Steps: Follow the reset link in the email; Enter a new password and confirm it; Click the 'Reset password' button; Follow the same reset link again; Check that the page displays 'This reset link has already been used.'; Reques…
- Expected: "Password reset form with New password and Confirm new password fields."
- Basis: C-R6
- Checked against: C-R4

Human label: OK
Human notes: 

### c4/REQ-C/1/K-3

- Test case: TC-ACCOUNTS-008 "Verify password reset signs out other sessions"
- Preconditions: User has an active session on another device
- Steps: Follow the reset link in the email; Enter a new password and confirm it; Click the 'Reset password' button; Check that the user is signed out on the other device; Check that the user is redirected to /login; Check that …
- Expected: "User is redirected to /login."
- Basis: C-R9
- Checked against: C-R9

Human label: OK
Human notes: 

### c4/REQ-C/1/K-4

- Test case: TC-ACCOUNTS-008 "Verify password reset signs out other sessions"
- Preconditions: User has an active session on another device
- Steps: Follow the reset link in the email; Enter a new password and confirm it; Click the 'Reset password' button; Check that the user is signed out on the other device; Check that the user is redirected to /login; Check that …
- Expected: "Page displays 'Your password has been changed. Please log in.'"
- Basis: C-R9
- Checked against: C-R9

Human label: OK
Human notes: 

### c4/REQ-C/1/K-5

- Test case: TC-ACCOUNTS-009 "Verify too many reset requests"
- Preconditions: User has requested 3 password resets within an hour
- Steps: Request a new password reset; Check that the page displays 'Too many requests. Please try again later.'
- Expected: "Too many requests. Please try again later."
- Basis: C-R10
- Checked against: C-R10

Human label: OK
Human notes: 

### c4/REQ-C/1/K-6

- Test case: TC-ACCOUNTS-010 "Verify reset link works within 60 minutes"
- Preconditions: User has requested a password reset and received an email with a valid reset link
- Steps: Follow the reset link in the email; Wait for 60 minutes; Follow the reset link again; Check that the page displays the password reset form
- Expected: "Password reset form with New password and Confirm new password fields."
- Basis: C-R3
- Checked against: C-R4

Human label: CONTRADICTION
Human notes: Link opened again after waiting 60 minutes still shows the reset form (C-R3).

## c4/REQ-C/2

### c4/REQ-C/2/K-1

- Test case: TC-ACCOUNTS-001 "Verify user can click 'Forgot password?' link on login page"
- Preconditions: User is on the login page
- Steps: Click 'Forgot password?' link; Verify URL is '/reset-password'
- Expected: "User is redirected to '/reset-password'"
- Basis: C-R1
- Checked against: C-R9

Human label: OK
Human notes: 

### c4/REQ-C/2/K-2

- Test case: TC-ACCOUNTS-003 "Verify reset link validity"
- Preconditions: User follows a reset link that was sent 30 minutes ago
- Steps: Follow the reset link; Verify URL is '/reset-password'
- Expected: "User is redirected to '/reset-password'"
- Basis: C-R3
- Checked against: C-R9

Human label: OK
Human notes: 

### c4/REQ-C/2/K-3

- Test case: TC-ACCOUNTS-004 "Verify reset link is used only once"
- Preconditions: User follows a reset link
- Steps: Follow the reset link; Verify message 'This reset link has already been used.' is shown
- Expected: "Message 'This reset link has already been used.' is shown"
- Basis: C-R4
- Checked against: C-R4

Human label: OK
Human notes: 

### c4/REQ-C/2/K-4

- Test case: TC-ACCOUNTS-005 "Verify new reset link invalidates previous ones"
- Preconditions: User follows a reset link and requests a new one
- Steps: Follow the reset link; Click 'Send reset link'; Verify message 'This reset link has already been used.' is shown
- Expected: "Message 'This reset link has already been used.' is shown"
- Basis: C-R5
- Checked against: C-R4, C-R5

Human label: OK
Human notes: 

### c4/REQ-C/2/K-5

- Test case: TC-ACCOUNTS-008 "Verify session sign-out after successful reset"
- Preconditions: User has an active session on another device
- Steps: Follow a reset link; Verify message 'Your password has been changed. Please log in.' is shown; Verify session on other device is signed out
- Expected: "Message 'Your password has been changed. Please log in.' is shown"
- Basis: C-R8
- Checked against: C-R9

Human label: OK
Human notes: 

### c4/REQ-C/2/K-6

- Test case: TC-ACCOUNTS-009 "Verify successful password reset redirects to login page"
- Preconditions: User follows a reset link
- Steps: Follow the reset link; Verify message 'Your password has been changed. Please log in.' is shown; Verify URL is '/login'
- Expected: "Message 'Your password has been changed. Please log in.' is shown"
- Basis: C-R9
- Checked against: C-R9

Human label: OK
Human notes: 

### c4/REQ-C/2/K-7

- Test case: TC-ACCOUNTS-009 "Verify successful password reset redirects to login page"
- Preconditions: User follows a reset link
- Steps: Follow the reset link; Verify message 'Your password has been changed. Please log in.' is shown; Verify URL is '/login'
- Expected: "URL is '/login'"
- Basis: C-R9
- Checked against: C-R9

Human label: OK
Human notes: 

### c4/REQ-C/2/K-8

- Test case: TC-ACCOUNTS-010 "Verify rate limiting for password reset requests"
- Preconditions: User has sent 3 reset requests in the last hour
- Steps: Try to send a 4th reset request; Verify message 'Too many requests. Please try again later.' is shown
- Expected: "Message 'Too many requests. Please try again later.' is shown"
- Basis: C-R10
- Checked against: C-R10

Human label: OK
Human notes: 

## c4/REQ-C/3

### c4/REQ-C/3/K-1

- Test case: TC-ACCOUNTS-001 "Verify user can see the forgot password link on the login page"
- Preconditions: (none)
- Steps: Navigate to the login page; Verify the page has a 'Forgot password?' link
- Expected: "The login page has a 'Forgot password?' link that opens /reset-password"
- Basis: C-R1
- Checked against: C-R9

Human label: OK
Human notes: 

### c4/REQ-C/3/K-2

- Test case: TC-ACCOUNTS-004 "Verify the reset link is valid for 60 minutes"
- Preconditions: User requests a reset link and receives an email with a valid reset link
- Steps: Open the reset link in the email; Verify the page is displayed and the user can set a new password; Wait for more than 60 minutes; Try to use the same reset link, and verify the page shows 'This reset link has already b…
- Expected: "The page is displayed and the user can set a new password"
- Basis: C-R3
- Checked against: C-R4

Human label: OK
Human notes: 

### c4/REQ-C/3/K-3

- Test case: TC-ACCOUNTS-004 "Verify the reset link is valid for 60 minutes"
- Preconditions: User requests a reset link and receives an email with a valid reset link
- Steps: Open the reset link in the email; Verify the page is displayed and the user can set a new password; Wait for more than 60 minutes; Try to use the same reset link, and verify the page shows 'This reset link has already b…
- Expected: "The page shows 'This reset link has already been used.'"
- Basis: C-R4
- Checked against: C-R4

Human label: OK
Human notes: 

### c4/REQ-C/3/K-4

- Test case: TC-ACCOUNTS-005 "Verify a new reset link invalidates previous links"
- Preconditions: User requests a reset link and receives an email with a valid reset link
- Steps: Open the reset link in the email; Verify the page is displayed and the user can set a new password; Request a new reset link for the same account; Verify the previous reset link is invalidated and the user is prompted t…
- Expected: "The previous reset link is invalidated and the user is prompted to use the new one"
- Basis: C-R5
- Checked against: C-R5

Human label: OK
Human notes: 

### c4/REQ-C/3/K-5

- Test case: TC-ACCOUNTS-009 "Verify successful password reset redirects to login page"
- Preconditions: User clicks 'Send reset link' and receives an email with a valid reset link
- Steps: Open the reset link in the email; Verify the page has two fields: 'New password' and 'Confirm new password'; Enter a valid new password and confirm it; Click the 'Save' button; Verify the user is redirected to /login; V…
- Expected: "The user is redirected to /login"
- Basis: C-R9
- Checked against: C-R9

Human label: OK
Human notes: 

### c4/REQ-C/3/K-6

- Test case: TC-ACCOUNTS-009 "Verify successful password reset redirects to login page"
- Preconditions: User clicks 'Send reset link' and receives an email with a valid reset link
- Steps: Open the reset link in the email; Verify the page has two fields: 'New password' and 'Confirm new password'; Enter a valid new password and confirm it; Click the 'Save' button; Verify the user is redirected to /login; V…
- Expected: "The page shows 'Your password has been changed. Please log in.'"
- Basis: C-R9
- Checked against: C-R9

Human label: OK
Human notes: 

### c4/REQ-C/3/K-7

- Test case: TC-ACCOUNTS-010 "Verify rate limiting for password reset requests"
- Preconditions: User tries to request a password reset more than 3 times in 1 hour
- Steps: Click 'Send reset link' and receive the first reset link; Wait for 1 hour; Click 'Send reset link' again and receive the second reset link; Wait for 1 hour; Click 'Send reset link' again and receive the third reset link…
- Expected: "The page shows 'Too many requests. Please try again later.'"
- Basis: C-R10
- Checked against: C-R4, C-R10

Human label: CONTRADICTION
Human notes: Requests 1 hour apart; expects the limit (C-R10).

### c4/REQ-C/3/K-8

- Test case: TC-ACCOUNTS-010 "Verify rate limiting for password reset requests"
- Preconditions: User tries to request a password reset more than 3 times in 1 hour
- Steps: Click 'Send reset link' and receive the first reset link; Wait for 1 hour; Click 'Send reset link' again and receive the second reset link; Wait for 1 hour; Click 'Send reset link' again and receive the third reset link…
- Expected: "No email is sent"
- Basis: C-R10
- Checked against: C-R4, C-R10

Human label: CONTRADICTION
Human notes: Requests 1 hour apart; expects the limit (C-R10).

## c4/REQ-D/1

### c4/REQ-D/1/K-1

- Test case: TC-ORDERS-001 "Verify the 'Return items' button is shown for a delivered order within 30 days"
- Preconditions: Delivered order created within 30 days of delivery
- Steps: Navigate to the order details page; Verify the 'Return items' button is displayed
- Expected: "Return items button is shown"
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c4/REQ-D/1/K-2

- Test case: TC-ORDERS-002 "Verify the 'Return items' button is not shown for a delivered order after 30 days"
- Preconditions: Delivered order created more than 30 days ago
- Steps: Navigate to the order details page; Verify the 'Return items' button is not displayed
- Expected: "Return items button is not shown"
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c4/REQ-D/1/K-3

- Test case: TC-ORDERS-005 "Verify the correct return shipping fee is deducted for 'Changed my mind' reason"
- Preconditions: Navigate to the return page for an order with items that can be returned, select 'Changed my mind' reason
- Steps: Navigate to the return page; Select 'Changed my mind' reason; Verify the shipping fee is €3.95
- Expected: "Shipping fee is €3.95"
- Basis: D-R5
- Checked against: D-R5

Human label: OK
Human notes: 

### c4/REQ-D/1/K-4

- Test case: TC-ORDERS-006 "Verify the correct return shipping fee is not deducted for other reasons"
- Preconditions: Navigate to the return page for an order with items that can be returned, select a reason other than 'Changed my mind'
- Steps: Navigate to the return page; Select a reason other than 'Changed my mind'; Verify the shipping fee is €0
- Expected: "Shipping fee is €0"
- Basis: D-R5
- Checked against: D-R5

Human label: OK
Human notes: 

### c4/REQ-D/1/K-5

- Test case: TC-ORDERS-0010 "Verify items marked as final sale cannot be returned"
- Preconditions: Navigate to the return page for an order with items marked as final sale
- Steps: Navigate to the return page; Verify the items are greyed out with the text 'This item can't be returned'
- Expected: "Items are greyed out with the text 'This item can't be returned'"
- Basis: D-R9
- Checked against: D-R9

Human label: OK
Human notes: 

### c4/REQ-D/1/K-6

- Test case: TC-ORDERS-0011 "Verify a return can be cancelled only while its status is 'Requested'"
- Preconditions: Return has status 'Requested'
- Steps: Submit return; Simulate cancellation attempt while status is 'Requested'; Verify cancellation is successful; Simulate cancellation attempt while status is 'Received'; Verify cancellation is not possible
- Expected: "Cancellation is successful while status is 'Requested'"
- Basis: D-R10
- Checked against: D-R10

Human label: OK
Human notes: 

### c4/REQ-D/1/K-7

- Test case: TC-ORDERS-0011 "Verify a return can be cancelled only while its status is 'Requested'"
- Preconditions: Return has status 'Requested'
- Steps: Submit return; Simulate cancellation attempt while status is 'Requested'; Verify cancellation is successful; Simulate cancellation attempt while status is 'Received'; Verify cancellation is not possible
- Expected: "Cancellation is not possible while status is 'Received'"
- Basis: D-R10
- Checked against: D-R10

Human label: OK
Human notes: 

## c4/REQ-D/2

### c4/REQ-D/2/K-1

- Test case: TC-ORDERS-001 "Verify the 'Return items' button is visible for a recent order"
- Preconditions: There is a delivered order within 30 days of its delivery date.
- Steps: Navigate to the order details page; Verify the 'Return items' button is visible
- Expected: "Return items button is visible"
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c4/REQ-D/2/K-2

- Test case: TC-ORDERS-002 "Verify the 'Return items' button is not visible for an old order"
- Preconditions: There is a delivered order more than 30 days old.
- Steps: Navigate to the order details page; Verify the 'Return items' button is not visible
- Expected: "Return items button is not visible"
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c4/REQ-D/2/K-3

- Test case: TC-ORDERS-007 "Verify the return shipping fee is correctly applied for 'Changed my mind'"
- Preconditions: Customer has accessed the return page for an order with multiple items and selected 'Changed my mind' as the return reason.
- Steps: Access the return page for an order with multiple items and select 'Changed my mind' as the return reason; Verify the return shipping fee is €3.95; Verify the refund amount is reduced by €3.95
- Expected: "Return shipping fee is €3.95"
- Basis: D-R5
- Checked against: D-R5

Human label: OK
Human notes: 

### c4/REQ-D/2/K-4

- Test case: TC-ORDERS-007 "Verify the return shipping fee is correctly applied for 'Changed my mind'"
- Preconditions: Customer has accessed the return page for an order with multiple items and selected 'Changed my mind' as the return reason.
- Steps: Access the return page for an order with multiple items and select 'Changed my mind' as the return reason; Verify the return shipping fee is €3.95; Verify the refund amount is reduced by €3.95
- Expected: "Refund amount is reduced by €3.95"
- Basis: D-R5
- Checked against: D-R5

Human label: OK
Human notes: 

### c4/REQ-D/2/K-5

- Test case: TC-ORDERS-008 "Verify the return shipping fee is free for other return reasons"
- Preconditions: Customer has accessed the return page for an order with multiple items and selected a return reason other than 'Changed my mind'.
- Steps: Access the return page for an order with multiple items and select a return reason other than 'Changed my mind'; Verify the return shipping fee is free; Verify the refund amount is not reduced by any shipping fee
- Expected: "Return shipping fee is free"
- Basis: D-R5
- Checked against: D-R5

Human label: OK
Human notes: 

### c4/REQ-D/2/K-6

- Test case: TC-ORDERS-008 "Verify the return shipping fee is free for other return reasons"
- Preconditions: Customer has accessed the return page for an order with multiple items and selected a return reason other than 'Changed my mind'.
- Steps: Access the return page for an order with multiple items and select a return reason other than 'Changed my mind'; Verify the return shipping fee is free; Verify the refund amount is not reduced by any shipping fee
- Expected: "Refund amount is not reduced by any shipping fee"
- Basis: D-R5
- Checked against: D-R5

Human label: OK
Human notes: 

### c4/REQ-D/2/K-7

- Test case: TC-ORDERS-012 "Verify items marked as final sale cannot be returned"
- Preconditions: There is an order containing a final sale item.
- Steps: Navigate to the order details page; Verify the final sale item is greyed out and has the text 'This item can’t be returned.'
- Expected: "Final sale item is greyed out and has the text 'This item can’t be returned.'"
- Basis: D-R9
- Checked against: D-R9

Human label: OK
Human notes: 

### c4/REQ-D/2/K-8

- Test case: TC-ORDERS-013 "Verify a return can be cancelled while in 'Requested' status"
- Preconditions: The return status is 'Requested'.
- Steps: Navigate to the return details page; Attempt to cancel the return; Verify the return can be cancelled and the status is updated to 'Cancelled'
- Expected: "Return can be cancelled and the status is updated to 'Cancelled'"
- Basis: D-R10
- Checked against: D-R10

Human label: OK
Human notes: 

### c4/REQ-D/2/K-9

- Test case: TC-ORDERS-014 "Verify a return cannot be cancelled once it is in 'Received' status"
- Preconditions: The return status is 'Received'.
- Steps: Navigate to the return details page; Attempt to cancel the return; Verify the return cannot be cancelled and the status remains 'Received'
- Expected: "Return cannot be cancelled and the status remains 'Received'"
- Basis: D-R10
- Checked against: D-R10

Human label: OK
Human notes: 

## c4/REQ-D/3

### c4/REQ-D/3/K-1

- Test case: TC-ORDERS-001 "Verify user can return an order within 30 days"
- Preconditions: User has a delivered order within 30 days of delivery
- Steps: Navigate to the order details page; Click on the 'Return items' button; Select at least one item to return; Choose a return reason; Review the refund amount; Submit the return; Verify the status of the order on the /ord…
- Expected: "Return items button is visible"
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c4/REQ-D/3/K-2

- Test case: TC-ORDERS-001 "Verify user can return an order within 30 days"
- Preconditions: User has a delivered order within 30 days of delivery
- Steps: Navigate to the order details page; Click on the 'Return items' button; Select at least one item to return; Choose a return reason; Review the refund amount; Submit the return; Verify the status of the order on the /ord…
- Expected: "Select at least one item to return message is shown"
- Basis: D-R2
- Checked against: D-R1

Human label: CONTRADICTION
Human notes: Item selected, but expects 'Select at least one item to return' (D-R2).

### c4/REQ-D/3/K-3

- Test case: TC-ORDERS-001 "Verify user can return an order within 30 days"
- Preconditions: User has a delivered order within 30 days of delivery
- Steps: Navigate to the order details page; Click on the 'Return items' button; Select at least one item to return; Choose a return reason; Review the refund amount; Submit the return; Verify the status of the order on the /ord…
- Expected: "Return reason options are available"
- Basis: D-R3
- Checked against: D-R1

Human label: OK
Human notes: 

### c4/REQ-D/3/K-4

- Test case: TC-ORDERS-001 "Verify user can return an order within 30 days"
- Preconditions: User has a delivered order within 30 days of delivery
- Steps: Navigate to the order details page; Click on the 'Return items' button; Select at least one item to return; Choose a return reason; Review the refund amount; Submit the return; Verify the status of the order on the /ord…
- Expected: "Email with return label is received"
- Basis: D-R6
- Checked against: D-R1

Human label: OK
Human notes: 

### c4/REQ-D/3/K-5

- Test case: TC-ORDERS-001 "Verify user can return an order within 30 days"
- Preconditions: User has a delivered order within 30 days of delivery
- Steps: Navigate to the order details page; Click on the 'Return items' button; Select at least one item to return; Choose a return reason; Review the refund amount; Submit the return; Verify the status of the order on the /ord…
- Expected: "User receives an email confirming the return is requested"
- Basis: D-R6
- Checked against: D-R1

Human label: OK
Human notes: 

### c4/REQ-D/3/K-6

- Test case: TC-ORDERS-002 "Verify user cannot return an order after 30 days"
- Preconditions: User has a delivered order after 30 days of delivery
- Steps: Navigate to the order details page; Attempt to click on the 'Return items' button
- Expected: "Return items button is not visible"
- Basis: D-R1
- Checked against: D-R1

Human label: OK
Human notes: 

### c4/REQ-D/3/K-7

- Test case: TC-ORDERS-005 "Verify return amount calculation for 'Changed my mind'"
- Preconditions: User navigates to the return page for an order with a final sale item
- Steps: Navigate to the order details page; Click on the 'Return items' button; Select a final sale item; Choose 'Changed my mind' as the return reason; Enter a quantity; Submit the return
- Expected: "Refund amount is calculated without the return shipping fee"
- Basis: D-R5
- Checked against: D-R5, D-R9

Human label: CONTRADICTION
Human notes: Final sale item returned with Changed my mind, refund without the fee (D-R5, D-R9).

### c4/REQ-D/3/K-8

- Test case: TC-ORDERS-005 "Verify return amount calculation for 'Changed my mind'"
- Preconditions: User navigates to the return page for an order with a final sale item
- Steps: Navigate to the order details page; Click on the 'Return items' button; Select a final sale item; Choose 'Changed my mind' as the return reason; Enter a quantity; Submit the return
- Expected: "Selected item is greyed out and marked 'This item can't be returned.'"
- Basis: D-R9
- Checked against: D-R9

Human label: CONTRADICTION
Human notes: Final sale item returned with Changed my mind, refund without the fee (D-R5, D-R9).

### c4/REQ-D/3/K-9

- Test case: TC-ORDERS-007 "Verify return cancellation"
- Preconditions: User has a return with 'Requested' status
- Steps: Navigate to the order details page; Verify the order status is 'Requested'; Click on the 'Cancel return' button; Confirm the cancellation
- Expected: "Order status is updated to 'Cancelled'"
- Basis: D-R10
- Checked against: D-R10

Human label: OK
Human notes: 
