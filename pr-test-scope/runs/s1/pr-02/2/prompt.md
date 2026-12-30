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

Title: Keep the discount from exceeding the subtotal

```diff
diff --git a/server.js b/server.js
index 5fb0ff0..faf3aa6 100644
--- a/server.js
+++ b/server.js
@@ -121,7 +121,7 @@ async function cartView(session) {
     return { id, name: p.name, price: p.price, qty, total: money(p.price * qty) };
   });
   const subtotal = money(lines.reduce((s, l) => s + l.total, 0));
-  const discount = cart.code ? money((subtotal * cart.code.percent) / 100) : 0;
+  const discount = cart.code ? money(Math.min(cart.code.percent, subtotal)) : 0;
   return { lines, count: lines.reduce((s, l) => s + l.qty, 0), subtotal, code: cart.code?.code ?? null, discount, total: money(subtotal - discount) };
 }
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
