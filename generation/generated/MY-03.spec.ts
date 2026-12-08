import { test, expect } from '@playwright/test';

test('MY-03 Checkout overview shows correct totals', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Precondition: user is logged in
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/inventory\.html/);

  // Precondition: cart is empty
  await expect(page.locator('.shopping_cart_badge')).toHaveCount(0);

  // Steps 1-2: add products
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  await expect(page.locator('.shopping_cart_badge')).toHaveText('2');

  // Step 3: open cart
  await page.locator('[data-test="shopping-cart-link"]').click();
  await expect(page).toHaveURL(/cart\.html/);

  // Step 4: checkout
  await page.locator('[data-test="checkout"]').click();
  await expect(page).toHaveURL(/checkout-step-one\.html/);

  // Step 5: customer information
  await page.locator('[data-test="firstName"]').fill('Ada');
  await page.locator('[data-test="lastName"]').fill('Lovelace');
  await page.locator('[data-test="postalCode"]').fill('10001');

  // Step 6: continue
  await page.locator('[data-test="continue"]').click();

  // Expected result
  await expect(page).toHaveURL(/checkout-step-two\.html/);
  await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Overview');

  const itemNames = page.locator('[data-test="inventory-item-name"]');
  await expect(itemNames).toHaveCount(2);
  await expect(itemNames).toHaveText(['Sauce Labs Backpack', 'Sauce Labs Bike Light']);

  await expect(page.locator('[data-test="subtotal-label"]')).toHaveText('Item total: $39.98');
  await expect(page.locator('[data-test="tax-label"]')).toHaveText('Tax: $3.20');
  await expect(page.locator('[data-test="total-label"]')).toHaveText('Total: $43.18');
});
