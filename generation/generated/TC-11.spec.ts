import { test, expect } from '@playwright/test';

test('TC-11 Checkout iptali', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Precondition: user is logged in
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/inventory\.html/);

  // Precondition: at least one product is in the cart
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

  // Step 1: click the cart icon
  await page.locator('[data-test="shopping-cart-link"]').click();
  await expect(page).toHaveURL(/cart\.html/);

  // Step 2: click "Checkout"
  await page.locator('[data-test="checkout"]').click();
  await expect(page).toHaveURL(/checkout-step-one\.html/);

  // Step 3: click "Cancel" on the information form
  await page.locator('[data-test="cancel"]').click();

  // ASSUMPTION: Cancelling checkout returns the user to the cart page
  await expect(page).toHaveURL(/cart\.html/);
  await expect(page.locator('[data-test="title"]')).toHaveText('Your Cart');

  // ASSUMPTION: The cart contents are preserved after cancelling
  await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText('Sauce Labs Backpack');
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
});
