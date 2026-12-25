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

# REQ-B: Cart and discount codes

**Ticket:** SHOP-437 · **Area:** Checkout · **Release:** 3.8

## Background

Customers collect products in a cart before checkout and can apply a discount code from our marketing campaigns. This ticket covers the cart page (`/cart`) and the order summary shown on it. All prices are in EUR.

## Rules

- **B-R1** "Add to cart" on a product page adds 1 unit of that product. The cart icon in the header shows the total number of units in the cart.
- **B-R2** On the cart page, each line has + and − buttons to change the quantity. Pressing − when the quantity is 1 removes the line.
- **B-R3** When a line is removed, the message "Item removed." appears with an Undo link for 5 seconds.
- **B-R4** The subtotal is the sum of price × quantity for all lines, shown with two decimals (for example €12.50).
- **B-R5** Shipping costs €4.90. Shipping is free when the subtotal is €50.00 or more.
- **B-R6** Two kinds of discount code exist: percentage codes (for example `SAVE10` gives 10% off the subtotal) and fixed-amount codes (for example `FIVEOFF` gives €5.00 off the subtotal). Discounts never apply to shipping.
- **B-R7** Only one discount code can be used per order. Applying a second code replaces the first.
- **B-R8** Discount codes are not case-sensitive: `save10` and `SAVE10` are the same code.
- **B-R9** If the entered code does not exist, show "This code is not valid." under the code field, and the totals do not change.
- **B-R10** For logged-in customers, the cart is saved to their account and shown on any device they log in from.

## Notes

- The cart should update instantly when the quantity changes.
- When a code is applied, the discount should be clearly visible in the order summary.
- If the cart cannot be loaded, show an appropriate error.
