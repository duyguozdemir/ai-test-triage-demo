import { test, expect, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

// Each test signs in as its own fresh account, so parallel tests never share a saved cart.
async function signInAsNewUser(page: Page) {
  const username = `cart-${randomUUID().slice(0, 12)}`;
  const res = await page.request.post('/api/signup', {
    data: { username, email: `${username}@example.com`, password: 's3cure-pass' },
  });
  expect(res.status()).toBe(201);
  await page.goto('/');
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

test('saved cart keeps the items you added', async ({ page }) => {
  await signInAsNewUser(page);
  await page.request.delete('/api/cart');
  await addFromProductPage(page, 'fleece-jacket');
  await addFromProductPage(page, 'water-bottle');
  await page.goto('/cart');
  await expect(page.getByTestId('cart-line')).toHaveCount(2);
  await expect(page.getByTestId('subtotal')).toHaveText('$61.99');
});

test('removing the last item empties the cart', async ({ page }) => {
  await signInAsNewUser(page);
  await page.request.delete('/api/cart');
  await addFromProductPage(page, 'bike-light');
  await page.goto('/cart');
  await page.getByRole('button', { name: 'Remove Bike Light' }).click();
  await expect(page.getByText('Your cart is empty')).toBeVisible();
});
