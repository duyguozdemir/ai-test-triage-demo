import { test, expect } from '@playwright/test';

test('TC-05 Birden fazla ürünü sepete ekleme', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Precondition: user is logged in and on the inventory page with an empty cart
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveCount(0);

  const boltItem = page
    .locator('[data-test="inventory-item"]')
    .filter({ hasText: 'Sauce Labs Bolt T-Shirt' });
  const fleeceItem = page
    .locator('[data-test="inventory-item"]')
    .filter({ hasText: 'Sauce Labs Fleece Jacket' });

  // Step 1: add Bolt T-Shirt
  await boltItem.getByRole('button', { name: 'Add to cart' }).click();
  await expect(boltItem.getByRole('button', { name: 'Remove' })).toBeVisible();

  // Step 2: add Fleece Jacket
  await fleeceItem.getByRole('button', { name: 'Add to cart' }).click();
  await expect(fleeceItem.getByRole('button', { name: 'Remove' })).toBeVisible();

  // Badge shows "2"
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('2');

  // Step 3: open the cart
  await page.locator('[data-test="shopping-cart-link"]').click();
  await expect(page).toHaveURL(/cart\.html/);

  // Cart lists both products
  const cartNames = page.locator('[data-test="inventory-item-name"]');
  await expect(cartNames).toHaveCount(2);
  await expect(cartNames).toContainText([
    'Sauce Labs Bolt T-Shirt',
    'Sauce Labs Fleece Jacket',
  ]);
});
