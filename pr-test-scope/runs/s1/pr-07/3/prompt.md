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

Title: Require longer passwords on sign-up

```diff
diff --git a/server.js b/server.js
index 5fb0ff0..5a4e35f 100644
--- a/server.js
+++ b/server.js
@@ -258,7 +258,7 @@ route('POST /api/signup', async ({ session, body }) => {
   const password = String(body.password ?? '');
   if (!/^[a-z0-9_.-]{3,40}$/.test(username)) return { status: 400, body: { error: 'Choose a username with 3-40 letters or digits' } };
   if (!email.includes('@')) return { status: 400, body: { error: 'Enter a valid email address' } };
-  if (password.length < 8) return { status: 400, body: { error: 'Password must be at least 8 characters' } };
+  if (password.length < 12) return { status: 400, body: { error: 'Password must be at least 12 characters' } };
   if (await users.get(username)) return { status: 409, body: { error: 'That username is already taken' } };
   const user = { username, email, password, cartId: `cart-${username}` };
   await users.set(username, user);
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
