import { test, expect } from '@playwright/test';

test('TC-03 Checkout bilgi formunun doldurulması', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Preconditions: log in and add "Sauce Labs Backpack" to the cart
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/inventory\.html/);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

  // Step 1: click cart icon
  await page.locator('[data-test="shopping-cart-link"]').click();
  await expect(page).toHaveURL(/cart\.html/);

  // Step 2: click Checkout
  await page.locator('[data-test="checkout"]').click();
  await expect(page).toHaveURL(/checkout-step-one\.html/);

  // Steps 3-5: fill in the form
  const firstName = page.locator('[data-test="firstName"]');
  const lastName = page.locator('[data-test="lastName"]');
  const postalCode = page.locator('[data-test="postalCode"]');

  await firstName.fill('Ayşe');
  await lastName.fill('Yılmaz');
  await postalCode.fill('34000');

  // Entered values are visible in the corresponding fields
  await expect(firstName).toHaveValue('Ayşe');
  await expect(lastName).toHaveValue('Yılmaz');
  await expect(postalCode).toHaveValue('34000');

  // Step 6: click Continue
  await page.locator('[data-test="continue"]').click();

  // No error message, user lands on Checkout: Overview
  await expect(page.locator('[data-test="error"]')).toHaveCount(0);
  await expect(page).toHaveURL(/\/checkout-step-two\.html/);
  await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Overview');

  // "Sauce Labs Backpack" is listed in the summary
  await expect(
    page.locator('[data-test="inventory-item-name"]', { hasText: 'Sauce Labs Backpack' })
  ).toBeVisible();
});
