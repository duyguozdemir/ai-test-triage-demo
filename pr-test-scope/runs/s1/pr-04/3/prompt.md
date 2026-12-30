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

Title: Refresh header colours and search hint

```diff
diff --git a/public/index.html b/public/index.html
index d0535c7..94e3dcc 100644
--- a/public/index.html
+++ b/public/index.html
@@ -10,7 +10,7 @@
 <main>
   <h1>Products</h1>
   <label for="search">Search products</label>
-  <input id="search" class="search" type="search" placeholder="Name of a product" autocomplete="off">
+  <input id="search" class="search" type="search" placeholder="Try backpack or socks" autocomplete="off">
   <p class="muted" id="status">Loading products…</p>
   <ul class="grid" id="products" aria-label="Products"></ul>
 </main>
diff --git a/public/styles.css b/public/styles.css
index 54fc772..7c13251 100644
--- a/public/styles.css
+++ b/public/styles.css
@@ -1,9 +1,9 @@
 * { box-sizing: border-box; }
 body { margin: 0; font-family: system-ui, sans-serif; color: #1f2933; background: #f7f8fa; }
-header { display: flex; justify-content: space-between; align-items: center; padding: 12px 24px; background: #12355b; color: #fff; }
+header { display: flex; justify-content: space-between; align-items: center; padding: 12px 24px; background: #0f4c5c; color: #fff; }
 header a { color: #fff; text-decoration: none; margin-right: 16px; }
 header .brand { font-weight: 700; font-size: 18px; }
-header .badge { display: inline-block; min-width: 20px; padding: 0 6px; border-radius: 10px; background: #f5a623; color: #12355b; text-align: center; font-weight: 700; }
+header .badge { display: inline-block; min-width: 20px; padding: 0 6px; border-radius: 10px; background: #ffb703; color: #0f4c5c; text-align: center; font-weight: 700; }
 header .account a { margin-right: 0; }
 main { max-width: 920px; margin: 24px auto; padding: 0 16px; }
 h1 { font-size: 24px; }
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
