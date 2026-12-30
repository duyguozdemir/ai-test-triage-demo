# System

You are a QA engineer. You receive a pull request for a small web shop (Node server in server.js, pages in public/, shared browser code in public/app.js) and the list of its existing Playwright tests.
Decide what to test before the pull request is merged.

Answer with one JSON object and nothing else:
{
  "affected_features": ["feature the change affects", ...],
  "tests_to_run": [{"id": "T00", "reason": "why this test is needed for this change"}, ...],
  "manual_checks": ["one concrete check a person should do", ...]
}

- tests_to_run: only tests that this change could affect. Use only ids from the list. An empty list is allowed.
- manual_checks: only what the listed tests do not check. An empty list is allowed.

# User

# Pull request

Title: Disable the decrease button at the minimum quantity

```diff
diff --git a/public/cart.html b/public/cart.html
index be9eca4..71c8843 100644
--- a/public/cart.html
+++ b/public/cart.html
@@ -70,7 +70,7 @@ function row(line) {
     el('td', { text: money(line.price) }),
     el('td', {},
       el('span', { class: 'qty' },
-        el('button', { type: 'button', class: 'secondary', 'aria-label': `Decrease quantity of ${line.name}`, text: '−', onclick: () => change(line.id, -1) }),
+        el('button', { type: 'button', class: 'secondary', 'aria-label': `Decrease quantity of ${line.name}`, text: '−', disabled: line.qty <= 2, onclick: () => change(line.id, -1) }),
         el('output', { 'aria-label': `Quantity of ${line.name}`, text: String(line.qty) }),
         el('button', { type: 'button', class: 'secondary', 'aria-label': `Increase quantity of ${line.name}`, text: '+', onclick: () => change(line.id, 1) }),
       ),
```

# Existing tests

T01 cart.spec.ts › increasing the quantity updates the subtotal
T02 cart.spec.ts › removing the last item empties the cart
T03 cart.spec.ts › saved cart keeps the items you added
T04 catalog.spec.ts › backpack can be added to the cart from the catalog
T05 catalog.spec.ts › catalog lists every product
T06 catalog.spec.ts › search narrows the product list
T07 checkout.spec.ts › guest can place an order
T08 checkout.spec.ts › placing an order creates exactly one order
T09 dashboard.spec.ts › marking all messages as read clears the unread count
T10 login.spec.ts › a wrong password shows an error
T11 login.spec.ts › an existing customer can sign in
T12 product.spec.ts › product page shows name and price
T13 promotions.spec.ts › a discount code lowers the cart total
T14 promotions.spec.ts › a new discount code can be created
T15 signup.spec.ts › a visitor can create an account
