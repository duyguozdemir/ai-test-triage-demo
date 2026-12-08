import { test, expect } from '@playwright/test';

test('MY-01 Remove a product on the cart page', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Preconditions: log in
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/.*inventory\.html/);

  // Preconditions: add "Sauce Labs Backpack" to the cart
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

  // Step 1: click the cart icon
  await page.locator('[data-test="shopping-cart-link"]').click();
  await expect(page).toHaveURL(/.*cart\.html/);

  const cartItems = page.locator('[data-test="inventory-item"]');
  await expect(cartItems).toHaveCount(1);
  await expect(
    page.locator('[data-test="inventory-item-name"]', { hasText: 'Sauce Labs Backpack' })
  ).toBeVisible();

  // Step 2: click "Remove" next to "Sauce Labs Backpack"
  await page.locator('[data-test="remove-sauce-labs-backpack"]').click();

  // Expected: cart has no items
  await expect(cartItems).toHaveCount(0);
  await expect(
    page.locator('[data-test="inventory-item-name"]', { hasText: 'Sauce Labs Backpack' })
  ).toHaveCount(0);

  // Expected: cart icon shows no badge
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveCount(0);

  // Expected: "Checkout" button is still visible
  await expect(page.locator('[data-test="checkout"]')).toBeVisible();
});
