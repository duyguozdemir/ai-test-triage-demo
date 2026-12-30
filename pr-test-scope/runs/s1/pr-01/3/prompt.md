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

Title: Apply the password length rule on sign-in

```diff
diff --git a/server.js b/server.js
index 5fb0ff0..a15c212 100644
--- a/server.js
+++ b/server.js
@@ -269,6 +269,7 @@ route('POST /api/signup', async ({ session, body }) => {
 
 route('POST /api/login', async ({ session, body }) => {
   const email = String(body.email ?? '').trim().toLowerCase();
+  if (String(body.password ?? '').length < 10) return { status: 400, body: { error: 'Password must be at least 10 characters' } };
   const user = (await users.all()).find((u) => u.email === email);
   if (!(await services.checkPassword(user, body.password))) return { status: 401, body: { error: 'Email or password is incorrect' } };
   session.username = user.username;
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
