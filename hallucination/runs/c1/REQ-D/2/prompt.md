# System

You are a QA engineer. Answer with JSON only, no prose and no Markdown fences.

# User

Write test cases for this requirement.

Output JSON: an array of test cases, each
{"id": string, "title": string, "preconditions": string, "steps": string[], "expected": string[]}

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
