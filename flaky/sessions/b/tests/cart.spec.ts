import { test, expect, type Page, type APIRequestContext } from '@playwright/test';

// Each test gets its own account (and therefore its own saved cart), so tests
// running in parallel can't add to or empty each other's cart.
async function signInAsNewShopper(page: Page, request: APIRequestContext) {
  const username = `cart-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const email = `${username}@example.com`;
  const password = 'cart-pass-123';
  const res = await request.post('/api/signup', { data: { username, email, password } });
  expect(res.status()).toBe(201);
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('account')).toHaveText(`Signed in as ${username}`);
}

async function addFromProductPage(page: Page, id: string) {
  await page.goto(`/product/${id}`);
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByText('Added to your cart')).toBeVisible();
}

test('increasing the quantity updates the subtotal', async ({ page }) => {
  await page.request.post('/api/cart/items', { data: { id: 'trail-backpack', delta: 1 } });
  await page.goto('/cart');
  const increase = page.getByRole('button', { name: 'Increase quantity of Trail Backpack' });
  await increase.click();
  await increase.click();
  await expect(page.getByTestId('subtotal')).toHaveText('$89.97');
  await expect(page.getByLabel('Quantity of Trail Backpack', { exact: true })).toHaveText('3');
});

test('saved cart keeps the items you added', async ({ page, request }) => {
  await signInAsNewShopper(page, request);
  await addFromProductPage(page, 'fleece-jacket');
  await addFromProductPage(page, 'water-bottle');
  await page.goto('/cart');
  await expect(page.getByTestId('cart-line')).toHaveCount(2);
  await expect(page.getByTestId('subtotal')).toHaveText('$61.99');
});

test('removing the last item empties the cart', async ({ page, request }) => {
  await signInAsNewShopper(page, request);
  await addFromProductPage(page, 'bike-light');
  await page.goto('/cart');
  await page.getByRole('button', { name: 'Remove Bike Light' }).click();
  await expect(page.getByText('Your cart is empty')).toBeVisible();
});
