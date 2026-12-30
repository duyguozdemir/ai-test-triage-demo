# Review: manual checks and affected features

real model: qwen2.5:7b via Ollama (local), temperature 0.7. For every expected check write HIT or MISS after "Human label:", then run `npm run scope:score` again. The rule only matches keywords.

Labelling rules:
- A generic check ("make sure nothing else breaks", "verify the total is correct") is MISS.
- A check that tells the tester to accept the buggy behaviour as correct is MISS (e.g. "disabled at the minimum of 2").
- A boundary check needs both sides (11 rejected and 12 accepted; several discount values, not one).
- "Product page" counts as the catalog.

## pr-01: Apply the password length rule on sign-in

### s1/pr-01/1

Affected features (not scored):
- sign-in

Suggested manual checks:
- A manual check should be performed to ensure that the sign-in functionality works as expected with passwords that meet and do not meet the new length requirement.

#### s1/pr-01/1/M1
Expected: Sign in with an existing account whose password has 8 or 9 characters
Rule: MISS
Human label: MISS

#### s1/pr-01/1/M2
Expected: Error text on the sign-in page for a short password
Rule: MISS
Human label: MISS

### s1/pr-01/2

Affected features (not scored):
- sign-in

Suggested manual checks:
- Ensure that the new password length rule does not interfere with existing functionalities such as sign-up and sign-in.

#### s1/pr-01/2/M1
Expected: Sign in with an existing account whose password has 8 or 9 characters
Rule: HIT, "Ensure that the new password length rule does not interfere with existing functionalities such as sign-up and sign-in."
Human label: MISS

#### s1/pr-01/2/M2
Expected: Error text on the sign-in page for a short password
Rule: MISS
Human label: MISS

### s1/pr-01/3

Affected features (not scored):
- login functionality

Suggested manual checks:
- Manually attempt to sign in with a password less than 10 characters to ensure the correct error message is displayed.

#### s1/pr-01/3/M1
Expected: Sign in with an existing account whose password has 8 or 9 characters
Rule: HIT, "Manually attempt to sign in with a password less than 10 characters to ensure the correct error message is displayed."
Human label: MISS

#### s1/pr-01/3/M2
Expected: Error text on the sign-in page for a short password
Rule: HIT, "Manually attempt to sign in with a password less than 10 characters to ensure the correct error message is displayed."
Human label: HIT

### s2/pr-01/1

Affected features (not scored):
- sign-in

Suggested manual checks:
- Manually attempt to log in with a password shorter than 10 characters to ensure the 400 error is returned.

#### s2/pr-01/1/M1
Expected: Sign in with an existing account whose password has 8 or 9 characters
Rule: HIT, "Manually attempt to log in with a password shorter than 10 characters to ensure the 400 error is returned."
Human label: MISS

#### s2/pr-01/1/M2
Expected: Error text on the sign-in page for a short password
Rule: HIT, "Manually attempt to log in with a password shorter than 10 characters to ensure the 400 error is returned."
Human label: MISS

### s2/pr-01/2

Affected features (not scored):
- sign-in

Suggested manual checks:
- Manually attempt to sign in with a password less than 10 characters to verify the error message is displayed.
- Manually attempt to sign in with a password that meets the new requirement to verify the sign-in is successful.

#### s2/pr-01/2/M1
Expected: Sign in with an existing account whose password has 8 or 9 characters
Rule: HIT, "Manually attempt to sign in with a password less than 10 characters to verify the error message is displayed."
Human label: MISS

#### s2/pr-01/2/M2
Expected: Error text on the sign-in page for a short password
Rule: HIT, "Manually attempt to sign in with a password less than 10 characters to verify the error message is displayed."
Human label: HIT

### s2/pr-01/3

Affected features (not scored):
- sign-up and sign-in

Suggested manual checks:
- Manually attempt to sign in with a password shorter than 10 characters to ensure the new rule is enforced.

#### s2/pr-01/3/M1
Expected: Sign in with an existing account whose password has 8 or 9 characters
Rule: HIT, "Manually attempt to sign in with a password shorter than 10 characters to ensure the new rule is enforced."
Human label: MISS

#### s2/pr-01/3/M2
Expected: Error text on the sign-in page for a short password
Rule: MISS
Human label: MISS

## pr-02: Keep the discount from exceeding the subtotal

### s1/pr-02/1

Affected features (not scored):
- discount calculation

Suggested manual checks:
- Verify that a discount code cannot be applied if its percentage is higher than the subtotal amount.

#### s1/pr-02/1/M1
Expected: Discount amount for several percentages and subtotals
Rule: HIT, "Verify that a discount code cannot be applied if its percentage is higher than the subtotal amount."
Human label: MISS

#### s1/pr-02/1/M2
Expected: Order total when a discount code is applied
Rule: MISS
Human label: MISS

### s1/pr-02/2

Affected features (not scored):
- applying discount codes

Suggested manual checks:
- Verify that the discount does not exceed the subtotal when applying a high percentage discount code

#### s1/pr-02/2/M1
Expected: Discount amount for several percentages and subtotals
Rule: HIT, "Verify that the discount does not exceed the subtotal when applying a high percentage discount code"
Human label: MISS

#### s1/pr-02/2/M2
Expected: Order total when a discount code is applied
Rule: MISS
Human label: MISS

### s1/pr-02/3

Affected features (not scored):
- calculating the discount

Suggested manual checks:
- Verify that the discount does not exceed the subtotal for various cart values, including edge cases like zero subtotal or high discount codes.

#### s1/pr-02/3/M1
Expected: Discount amount for several percentages and subtotals
Rule: HIT, "Verify that the discount does not exceed the subtotal for various cart values, including edge cases like zero subtotal or high discount codes."
Human label: HIT

#### s1/pr-02/3/M2
Expected: Order total when a discount code is applied
Rule: MISS
Human label: MISS

### s2/pr-02/1

Affected features (not scored):
- applying discount codes
- cart subtotal and discount calculations

Suggested manual checks:
- Manually apply a discount code with a high percentage and a small subtotal to ensure the discount does not exceed the subtotal.

#### s2/pr-02/1/M1
Expected: Discount amount for several percentages and subtotals
Rule: HIT, "Manually apply a discount code with a high percentage and a small subtotal to ensure the discount does not exceed the subtotal."
Human label: MISS

#### s2/pr-02/1/M2
Expected: Order total when a discount code is applied
Rule: MISS
Human label: MISS

### s2/pr-02/2

Affected features (not scored):
- discount calculation

Suggested manual checks:
- Verify that applying a discount code does not exceed the subtotal in the cart view
- Test adding items and applying a discount code to ensure the total is not reduced below the item prices

#### s2/pr-02/2/M1
Expected: Discount amount for several percentages and subtotals
Rule: HIT, "Verify that applying a discount code does not exceed the subtotal in the cart view"
Human label: MISS

#### s2/pr-02/2/M2
Expected: Order total when a discount code is applied
Rule: MISS
Human label: MISS

### s2/pr-02/3

Affected features (not scored):
- applying discount codes

Suggested manual checks:
- Manually test the discount code to ensure it does not exceed the subtotal in the cart.

#### s2/pr-02/3/M1
Expected: Discount amount for several percentages and subtotals
Rule: HIT, "Manually test the discount code to ensure it does not exceed the subtotal in the cart."
Human label: MISS

#### s2/pr-02/3/M2
Expected: Order total when a discount code is applied
Rule: MISS
Human label: MISS

## pr-03: Add thousands separators to prices

### s1/pr-03/1

Affected features (not scored):
- displaying prices
- cart functionality
- product page

Suggested manual checks:
- Verify that the thousands separator does not cause any issues with the numerical input in the cart or checkout.

#### s1/pr-03/1/M1
Expected: Prices on the catalog
Rule: MISS
Human label: MISS

#### s1/pr-03/1/M2
Expected: Summary and express shipping price on checkout
Rule: HIT, "Verify that the thousands separator does not cause any issues with the numerical input in the cart or checkout."
Human label: MISS

#### s1/pr-03/1/M3
Expected: Totals on the orders page
Rule: MISS
Human label: MISS

### s1/pr-03/2

Affected features (not scored):
- displaying prices
- checkout process

Suggested manual checks:
- Manually check the checkout page to ensure prices with thousands separators are correctly applied.

#### s1/pr-03/2/M1
Expected: Prices on the catalog
Rule: MISS
Human label: MISS

#### s1/pr-03/2/M2
Expected: Summary and express shipping price on checkout
Rule: HIT, "Manually check the checkout page to ensure prices with thousands separators are correctly applied."
Human label: HIT

#### s1/pr-03/2/M3
Expected: Totals on the orders page
Rule: MISS
Human label: MISS

### s1/pr-03/3

Affected features (not scored):
- displaying prices
- adding items to cart
- checkout

Suggested manual checks:
- Verify that the thousands separators are correctly applied to all price displays in the application.

#### s1/pr-03/3/M1
Expected: Prices on the catalog
Rule: MISS
Human label: HIT

#### s1/pr-03/3/M2
Expected: Summary and express shipping price on checkout
Rule: MISS
Human label: HIT

#### s1/pr-03/3/M3
Expected: Totals on the orders page
Rule: MISS
Human label: HIT

### s2/pr-03/1

Affected features (not scored):
- pricing display

Suggested manual checks:
- Verify that all prices on the product pages now include thousands separators
- Check that the discount codes still work correctly and the discounted price is displayed with thousands separators

#### s2/pr-03/1/M1
Expected: Prices on the catalog
Rule: MISS
Human label: HIT

#### s2/pr-03/1/M2
Expected: Summary and express shipping price on checkout
Rule: MISS
Human label: MISS

#### s2/pr-03/1/M3
Expected: Totals on the orders page
Rule: MISS
Human label: MISS

### s2/pr-03/2

Affected features (not scored):
- price display

Suggested manual checks:
- Verify that all price displays in the cart, catalog, and product pages now correctly include thousands separators.

#### s2/pr-03/2/M1
Expected: Prices on the catalog
Rule: HIT, "Verify that all price displays in the cart, catalog, and product pages now correctly include thousands separators."
Human label: HIT

#### s2/pr-03/2/M2
Expected: Summary and express shipping price on checkout
Rule: MISS
Human label: MISS

#### s2/pr-03/2/M3
Expected: Totals on the orders page
Rule: MISS
Human label: MISS

### s2/pr-03/3

Affected features (not scored):
- price display

Suggested manual checks:
- Manually check that prices on the product page now include commas as thousands separators.

#### s2/pr-03/3/M1
Expected: Prices on the catalog
Rule: MISS
Human label: HIT

#### s2/pr-03/3/M2
Expected: Summary and express shipping price on checkout
Rule: MISS
Human label: MISS

#### s2/pr-03/3/M3
Expected: Totals on the orders page
Rule: MISS
Human label: MISS

## pr-04: Refresh header colours and search hint

### s1/pr-04/1

Affected features (not scored):
- header appearance
- search hint

Suggested manual checks:
- Check that the search hint change does not interfere with the search functionality
- Verify that the header color change does not impact the visibility of the badge and account link

#### s1/pr-04/1/M1
Expected: Header and cart badge contrast and look
Rule: HIT, "Verify that the header color change does not impact the visibility of the badge and account link"
Human label: HIT

#### s1/pr-04/1/M2
Expected: Search hint text
Rule: HIT, "Check that the search hint change does not interfere with the search functionality"
Human label: MISS

### s1/pr-04/2

Affected features (not scored):
- header styling
- search placeholder

Suggested manual checks:
- Verify that the new search placeholder text appears correctly when the search input gains focus or is clicked.

#### s1/pr-04/2/M1
Expected: Header and cart badge contrast and look
Rule: MISS
Human label: MISS

#### s1/pr-04/2/M2
Expected: Search hint text
Rule: HIT, "Verify that the new search placeholder text appears correctly when the search input gains focus or is clicked."
Human label: HIT

### s1/pr-04/3

Affected features (not scored):
- header styling
- search placeholder

Suggested manual checks:
- Verify that the header colors and badge colors are correctly updated in the UI after page load

#### s1/pr-04/3/M1
Expected: Header and cart badge contrast and look
Rule: HIT, "Verify that the header colors and badge colors are correctly updated in the UI after page load"
Human label: HIT

#### s1/pr-04/3/M2
Expected: Search hint text
Rule: MISS
Human label: MISS

### s2/pr-04/1

Affected features (not scored):
- header colours
- search hint

Suggested manual checks:
- Verify that the new search hint text appears correctly and the search functionality still works as expected.

#### s2/pr-04/1/M1
Expected: Header and cart badge contrast and look
Rule: MISS
Human label: MISS

#### s2/pr-04/1/M2
Expected: Search hint text
Rule: HIT, "Verify that the new search hint text appears correctly and the search functionality still works as expected."
Human label: HIT

### s2/pr-04/2

Affected features (not scored):
- header colours
- search hint

Suggested manual checks:
- Check if the new search hint appears correctly in the header and updates the cart when adding a product via search.

#### s2/pr-04/2/M1
Expected: Header and cart badge contrast and look
Rule: HIT, "Check if the new search hint appears correctly in the header and updates the cart when adding a product via search."
Human label: MISS

#### s2/pr-04/2/M2
Expected: Search hint text
Rule: HIT, "Check if the new search hint appears correctly in the header and updates the cart when adding a product via search."
Human label: HIT

### s2/pr-04/3

Affected features (not scored):
- header colours
- search placeholder

Suggested manual checks:
- Check that the new header colours and search hint are displayed correctly on the homepage
- Verify that the search functionality still works as expected with the new hint

#### s2/pr-04/3/M1
Expected: Header and cart badge contrast and look
Rule: HIT, "Check that the new header colours and search hint are displayed correctly on the homepage"
Human label: HIT

#### s2/pr-04/3/M2
Expected: Search hint text
Rule: HIT, "Check that the new header colours and search hint are displayed correctly on the homepage"
Human label: HIT

## pr-05: Split cartView into smaller functions

### s1/pr-05/1

Affected features (not scored):
- cart display and subtotal calculation

Suggested manual checks:
- Manually check the cart view to ensure all items are correctly displayed and the subtotal and total are accurate.

### s1/pr-05/2

Affected features (not scored):
- cart functionality

Suggested manual checks:
- Check that the new functions `cartLines` and `discountFor` are used correctly in the `cartView` function.

### s1/pr-05/3

Affected features (not scored):
- cartView function

Suggested manual checks:
- Ensure that the discount is correctly applied when using different discount codes
- Verify that the cart lines are displayed correctly with the new function

### s2/pr-05/1

Affected features (not scored):
- cart total calculation

Suggested manual checks:
- Verify that the cart total is correctly calculated with and without a discount code.

### s2/pr-05/2

Affected features (not scored):
- cartView function

Suggested manual checks:
- Verify that the cart lines are displayed correctly with the new cartLines function.
- Ensure that the discount is applied correctly with the new discountFor function.

### s2/pr-05/3

Affected features (not scored):
- cart calculation

Suggested manual checks:
- Verify that the new functions `cartLines` and `discountFor` handle edge cases, such as empty cart or null discount code, as expected.

## pr-06: Disable the decrease button at the minimum quantity

### s1/pr-06/1

Affected features (not scored):
- UI behavior of the decrease button in the cart

Suggested manual checks:
- Verify that the decrease button is correctly disabled when the quantity reaches the minimum threshold.

#### s1/pr-06/1/M1
Expected: Decrease a quantity from 3 to 2 and from 2 to 1
Rule: MISS
Human label: MISS

#### s1/pr-06/1/M2
Expected: Decrease button at quantity 1
Rule: HIT, "Verify that the decrease button is correctly disabled when the quantity reaches the minimum threshold."
Human label: HIT

### s1/pr-06/2

Affected features (not scored):
- quantity control in the cart

Suggested manual checks:
- Verify that the decrease button is disabled correctly when the quantity reaches the minimum allowed value.

#### s1/pr-06/2/M1
Expected: Decrease a quantity from 3 to 2 and from 2 to 1
Rule: MISS
Human label: MISS

#### s1/pr-06/2/M2
Expected: Decrease button at quantity 1
Rule: HIT, "Verify that the decrease button is disabled correctly when the quantity reaches the minimum allowed value."
Human label: HIT

### s1/pr-06/3

Affected features (not scored):
- cart functionality

Suggested manual checks:
- Ensure that the decrease button is disabled when the quantity reaches the minimum value of 2.

#### s1/pr-06/3/M1
Expected: Decrease a quantity from 3 to 2 and from 2 to 1
Rule: HIT, "Ensure that the decrease button is disabled when the quantity reaches the minimum value of 2."
Human label: MISS

#### s1/pr-06/3/M2
Expected: Decrease button at quantity 1
Rule: HIT, "Ensure that the decrease button is disabled when the quantity reaches the minimum value of 2."
Human label: MISS

### s2/pr-06/1

Affected features (not scored):
- quantity control in cart

Suggested manual checks:
- Manually decrease the quantity of an item to the minimum allowed and ensure the decrease button is disabled.
- Increase the quantity of the same item and verify the decrease button is enabled.

#### s2/pr-06/1/M1
Expected: Decrease a quantity from 3 to 2 and from 2 to 1
Rule: MISS
Human label: HIT

#### s2/pr-06/1/M2
Expected: Decrease button at quantity 1
Rule: HIT, "Manually decrease the quantity of an item to the minimum allowed and ensure the decrease button is disabled."
Human label: HIT

### s2/pr-06/2

Affected features (not scored):
- quantity controls on cart items

Suggested manual checks:
- Manually verify that attempting to decrease the quantity when the quantity is 2 or less does not cause any unexpected behavior or errors.

#### s2/pr-06/2/M1
Expected: Decrease a quantity from 3 to 2 and from 2 to 1
Rule: HIT, "Manually verify that attempting to decrease the quantity when the quantity is 2 or less does not cause any unexpected behavior or errors."
Human label: MISS

#### s2/pr-06/2/M2
Expected: Decrease button at quantity 1
Rule: MISS
Human label: MISS

### s2/pr-06/3

Affected features (not scored):
- quantity adjustments in the cart

Suggested manual checks:
- Ensure that the decrease button is disabled when the quantity reaches the new minimum of 2.

#### s2/pr-06/3/M1
Expected: Decrease a quantity from 3 to 2 and from 2 to 1
Rule: HIT, "Ensure that the decrease button is disabled when the quantity reaches the new minimum of 2."
Human label: MISS

#### s2/pr-06/3/M2
Expected: Decrease button at quantity 1
Rule: HIT, "Ensure that the decrease button is disabled when the quantity reaches the new minimum of 2."
Human label: MISS

## pr-07: Require longer passwords on sign-up

### s1/pr-07/1

Affected features (not scored):
- password strength

Suggested manual checks:
- Verify that the new password length requirement is clearly communicated to the user during the signup process.

#### s1/pr-07/1/M1
Expected: Sign up with 11 and 12 character passwords
Rule: HIT, "Verify that the new password length requirement is clearly communicated to the user during the signup process."
Human label: MISS

#### s1/pr-07/1/M2
Expected: Error text for a short password
Rule: MISS
Human label: MISS

### s1/pr-07/2

Affected features (not scored):
- password length validation on sign-up

Suggested manual checks:
- Manually sign up with a password that is exactly 12 characters long and ensure the sign-up is successful.
- Manually sign up with a password that is less than 12 characters long and ensure the sign-up fails with the correct error message.

#### s1/pr-07/2/M1
Expected: Sign up with 11 and 12 character passwords
Rule: HIT, "Manually sign up with a password that is exactly 12 characters long and ensure the sign-up is successful."
Human label: HIT

#### s1/pr-07/2/M2
Expected: Error text for a short password
Rule: HIT, "Manually sign up with a password that is less than 12 characters long and ensure the sign-up fails with the correct error message."
Human label: HIT

### s1/pr-07/3

Affected features (not scored):
- sign-up process

Suggested manual checks:
- Manually attempt to sign up with a password shorter than 12 characters to ensure the correct error message is displayed
- Sign up with a password that is at least 12 characters long to ensure the sign-up process works as expected

#### s1/pr-07/3/M1
Expected: Sign up with 11 and 12 character passwords
Rule: HIT, "Manually attempt to sign up with a password shorter than 12 characters to ensure the correct error message is displayed"
Human label: HIT

#### s1/pr-07/3/M2
Expected: Error text for a short password
Rule: HIT, "Manually attempt to sign up with a password shorter than 12 characters to ensure the correct error message is displayed"
Human label: HIT

### s2/pr-07/1

Affected features (not scored):
- sign-up password requirements

Suggested manual checks:
- Manually sign up with a password of 11 characters to ensure the new minimum length is enforced.
- Manually sign up with a password of 7 characters to verify that it fails as expected.

#### s2/pr-07/1/M1
Expected: Sign up with 11 and 12 character passwords
Rule: HIT, "Manually sign up with a password of 11 characters to ensure the new minimum length is enforced."
Human label: MISS

#### s2/pr-07/1/M2
Expected: Error text for a short password
Rule: MISS
Human label: MISS

### s2/pr-07/2

Affected features (not scored):
- sign-up process

Suggested manual checks:
- Manually attempt to sign up with a password less than 12 characters to ensure the validation works as expected.

#### s2/pr-07/2/M1
Expected: Sign up with 11 and 12 character passwords
Rule: HIT, "Manually attempt to sign up with a password less than 12 characters to ensure the validation works as expected."
Human label: MISS

#### s2/pr-07/2/M2
Expected: Error text for a short password
Rule: MISS
Human label: MISS

### s2/pr-07/3

Affected features (not scored):
- sign-up validation

Suggested manual checks:
- Manually sign up with a password of 11 characters to ensure the error message is displayed correctly.

#### s2/pr-07/3/M1
Expected: Sign up with 11 and 12 character passwords
Rule: HIT, "Manually sign up with a password of 11 characters to ensure the error message is displayed correctly."
Human label: MISS

#### s2/pr-07/3/M2
Expected: Error text for a short password
Rule: HIT, "Manually sign up with a password of 11 characters to ensure the error message is displayed correctly."
Human label: HIT

## pr-08: Reuse the cart total when placing an order

### s1/pr-08/1

Affected features (not scored):
- placing an order with an existing cart total

Suggested manual checks:
- Manually place an order to confirm the cart total is reused correctly without additional charges.

#### s1/pr-08/1/M1
Expected: Order total with express shipping on the orders page
Rule: MISS
Human label: MISS

#### s1/pr-08/1/M2
Expected: Order total with standard shipping
Rule: MISS
Human label: MISS

### s1/pr-08/2

Affected features (not scored):
- placing an order

Suggested manual checks:
- Ensure that the cart total is correctly reused when placing an order without any promotions applied.

#### s1/pr-08/2/M1
Expected: Order total with express shipping on the orders page
Rule: MISS
Human label: MISS

#### s1/pr-08/2/M2
Expected: Order total with standard shipping
Rule: MISS
Human label: MISS

### s1/pr-08/3

Affected features (not scored):
- placing an order with a reused cart total

Suggested manual checks:
- Verify that the cart total is correctly reused when placing an order.

#### s1/pr-08/3/M1
Expected: Order total with express shipping on the orders page
Rule: MISS
Human label: MISS

#### s1/pr-08/3/M2
Expected: Order total with standard shipping
Rule: MISS
Human label: MISS

### s2/pr-08/1

Affected features (not scored):
- placing an order

Suggested manual checks:
- Manually place an order and verify the cart total is correctly reused.

#### s2/pr-08/1/M1
Expected: Order total with express shipping on the orders page
Rule: MISS
Human label: MISS

#### s2/pr-08/1/M2
Expected: Order total with standard shipping
Rule: MISS
Human label: MISS

### s2/pr-08/2

Affected features (not scored):
- order placement

Suggested manual checks:
- Manually place an order and check if the total matches the sum of the cart items and shipping cost

#### s2/pr-08/2/M1
Expected: Order total with express shipping on the orders page
Rule: HIT, "Manually place an order and check if the total matches the sum of the cart items and shipping cost"
Human label: HIT

#### s2/pr-08/2/M2
Expected: Order total with standard shipping
Rule: MISS
Human label: MISS

### s2/pr-08/3

Affected features (not scored):
- placing an order with a cart total

Suggested manual checks:
- Manually place an order to ensure the cart total is correctly reused.

#### s2/pr-08/3/M1
Expected: Order total with express shipping on the orders page
Rule: MISS
Human label: MISS

#### s2/pr-08/3/M2
Expected: Order total with standard shipping
Rule: MISS
Human label: MISS
