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
