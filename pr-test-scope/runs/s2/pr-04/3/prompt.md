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

# Test code

```ts
--- cart.spec.ts
import { randomUUID } from 'node:crypto';
import { test, expect, type Page } from '@playwright/test';

async function signInAsNewShopper(page: Page) {
  const username = `shopper-${randomUUID().slice(0, 8)}`;
  const res = await page.request.post('/api/signup', {
    data: { username, email: `${username}@example.com`, password: 's3cure-pass' },
  });
  expect(res.ok()).toBeTruthy();
}

async function addFromProductPage(page: Page, id: string) {
  await page.goto(`/product/${id}`);
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByText('Added to your cart')).toBeVisible();
}

// T01
test('increasing the quantity updates the subtotal', async ({ page }) => {
  await page.request.post('/api/cart/items', { data: { id: 'trail-backpack', delta: 1 } });
  await page.goto('/cart');
  const increase = page.getByRole('button', { name: 'Increase quantity of Trail Backpack' });
  await increase.click();
  await increase.click();
  await expect(page.getByTestId('subtotal')).toHaveText('$89.97');
  await expect(page.getByLabel('Quantity of Trail Backpack', { exact: true })).toHaveText('3');
});

// T03
test('saved cart keeps the items you added', async ({ page }) => {
  await signInAsNewShopper(page);
  await addFromProductPage(page, 'fleece-jacket');
  await addFromProductPage(page, 'water-bottle');
  await page.goto('/cart');
  await expect(page.getByTestId('cart-line')).toHaveCount(2);
  await expect(page.getByTestId('subtotal')).toHaveText('$61.99');
});

// T02
test('removing the last item empties the cart', async ({ page }) => {
  await signInAsNewShopper(page);
  await addFromProductPage(page, 'bike-light');
  await page.goto('/cart');
  await page.getByRole('button', { name: 'Remove Bike Light' }).click();
  await expect(page.getByText('Your cart is empty')).toBeVisible();
});

--- catalog.spec.ts
import { test, expect } from '@playwright/test';

// T05
test('catalog lists every product', async ({ page }) => {
  await page.goto('/');
  const cards = page.getByRole('list', { name: 'Products' }).getByRole('listitem');
  await expect(cards).toHaveCount(6);
});

// T04
test('backpack can be added to the cart from the catalog', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Trail Backpack' })
    .getByRole('button', { name: 'Add to cart' })
    .click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await page.goto('/cart');
  await expect(page.getByTestId('cart-line')).toHaveCount(1);
  await expect(page.getByTestId('cart-line')).toContainText('Trail Backpack');
});

// T06
test('search narrows the product list', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Search products').fill('light');
  const cards = page.getByRole('list', { name: 'Products' }).getByRole('listitem');
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText('Bike Light');
});

--- checkout.spec.ts
import { test, expect } from '@playwright/test';

// T07
test('guest can place an order', async ({ page }) => {
  await page.addLocatorHandler(page.getByRole('dialog', { name: 'Join our newsletter' }), async () => {
    await page.getByRole('button', { name: 'No thanks' }).click();
  });
  await page.request.post('/api/cart/items', { data: { id: 'wool-socks', delta: 2 } });
  await page.goto('/checkout');
  await page.getByLabel('Full name').fill('Dana Lee');
  await page.getByLabel('Address').fill('12 Harbour Street, Leeds');
  await page.getByLabel('Shipping').selectOption('standard');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible();
});

// T08
test('placing an order creates exactly one order', async ({ page }) => {
  await page.addLocatorHandler(page.getByRole('dialog', { name: 'Join our newsletter' }), async () => {
    await page.getByRole('button', { name: 'No thanks' }).click();
  });
  await page.request.post('/api/cart/items', { data: { id: 'trail-backpack', delta: 1 } });
  await page.goto('/checkout');
  await page.getByLabel('Full name').fill('Sam Patel');
  await page.getByLabel('Address').fill('4 Mill Lane, York');
  await page.getByLabel('Shipping').selectOption('express');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible();
  await page.getByRole('link', { name: 'See your orders' }).click();
  await expect(page.getByTestId('order-row')).toHaveCount(1);
  await expect(page.getByTestId('order-row')).toContainText('1 × Trail Backpack');
});

--- dashboard.spec.ts
import { test, expect } from '@playwright/test';

// T09
test('marking all messages as read clears the unread count', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('unread-count')).toHaveText('3');
  const marked = page.waitForResponse(
    (r) => r.url().endsWith('/api/messages/read') && r.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Mark all as read' }).click();
  await marked;
  await expect(page.getByText('All caught up')).toBeVisible();
  const summary = await (await page.request.get('/api/messages/summary')).json();
  expect(summary.unread).toBe(0);
});

--- login.spec.ts
import { test, expect } from '@playwright/test';

// T11
test('an existing customer can sign in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('demo@shop.test');
  await page.getByLabel('Password').fill('demo1234');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('account')).toHaveText('Signed in as demo');
});

// T10
test('a wrong password shows an error', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('demo@shop.test');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toHaveText('Email or password is incorrect');
});

--- product.spec.ts
import { test, expect } from '@playwright/test';

// T12
test('product page shows name and price', async ({ page }) => {
  await page.goto('/product/fleece-jacket');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fleece Jacket');
  await expect(page.getByTestId('price')).toHaveText('$49.99');
});

--- promotions.spec.ts
import { randomUUID } from 'node:crypto';
import { test, expect } from '@playwright/test';

// T14
test('a new discount code can be created', async ({ page }) => {
  await page.request.delete('/api/codes/WELCOME10');
  await page.goto('/dashboard');
  await page.getByLabel('Code', { exact: true }).fill('WELCOME10');
  await page.getByLabel('Discount (%)').fill('10');
  await page.getByRole('button', { name: 'Create code' }).click();
  await expect(page.getByRole('row', { name: /WELCOME10 10% Active/ })).toBeVisible();
});

// T13
test('a discount code lowers the cart total', async ({ page }) => {
  const code = `SAVE-${randomUUID().slice(0, 8).toUpperCase()}`;
  const created = await page.request.post('/api/codes', { data: { code, percent: 10 } });
  expect(created.ok()).toBeTruthy();
  await page.goto('/product/fleece-jacket');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByText('Added to your cart')).toBeVisible();
  await page.goto('/cart');
  await page.getByLabel('Discount code').fill(code);
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByTestId('total')).toHaveText('$44.99');
});

--- signup.spec.ts
import { randomUUID } from 'node:crypto';
import { test, expect } from '@playwright/test';

// T15
test('a visitor can create an account', async ({ page }) => {
  const username = `shopper-${randomUUID().slice(0, 8)}`;
  await page.goto('/signup');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Email').fill(`${username}@example.com`);
  await page.getByLabel('Password').fill('s3cure-pass');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: `Welcome, ${username}!` })).toBeVisible();
});
```
