import { test, expect } from '@playwright/test';

test('TC-09 Sepetten ürün çıkarma', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Login
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/inventory\.html/);

  // Precondition: add a product to the cart
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

  // Step: go to the cart page
  await page.locator('[data-test="shopping-cart-link"]').click();
  await expect(page).toHaveURL(/cart\.html/);
  await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText('Sauce Labs Backpack');
  await expect(page.locator('[data-test="inventory-item"]')).toHaveCount(1);

  // Step: remove the product with "Remove"
  await page.locator('[data-test="remove-sauce-labs-backpack"]').click();

  // ASSUMPTION: "Sepet güncellenir" means the item disappears from the cart list and the cart badge is gone.
  await expect(page.locator('[data-test="inventory-item"]')).toHaveCount(0);
  await expect(page.locator('[data-test="inventory-item-name"]')).toHaveCount(0);
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveCount(0);
});
