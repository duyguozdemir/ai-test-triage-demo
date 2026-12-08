import { test, expect } from '@playwright/test';

test('MY-02 Continue shopping from the cart', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Precondition: user is logged in
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/.*inventory\.html/);

  // Precondition: user is on the cart page
  await page.locator('[data-test="shopping-cart-link"]').click();
  await expect(page).toHaveURL(/.*cart\.html/);
  await expect(page.locator('[data-test="title"]')).toHaveText('Your Cart');

  // Step 1: Click "Continue Shopping"
  await page.locator('[data-test="continue-shopping"]').click();

  // ASSUMPTION: User is returned to the products (inventory) page
  await expect(page).toHaveURL(/.*inventory\.html/);
  // ASSUMPTION: The products page shows the "Products" title and the inventory list
  await expect(page.locator('[data-test="title"]')).toHaveText('Products');
  await expect(page.locator('[data-test="inventory-list"]')).toBeVisible();
});
