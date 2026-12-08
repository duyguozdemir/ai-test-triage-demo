import { test, expect } from '@playwright/test';

test('TC-06 Sepete ürün ekleme', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Precondition: user is logged in
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/inventory\.html/);

  // Steps: add products to the cart
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();

  // ASSUMPTION: the cart badge shows the number of added products (2)
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('2');

  // ASSUMPTION: the buttons of the added products switch to "Remove"
  await expect(page.locator('[data-test="remove-sauce-labs-backpack"]')).toBeVisible();
  await expect(page.locator('[data-test="remove-sauce-labs-bike-light"]')).toBeVisible();

  // Steps: check the cart
  await page.locator('[data-test="shopping-cart-link"]').click();
  await expect(page).toHaveURL(/cart\.html/);

  // ASSUMPTION: "cart displays correctly" means exactly the added products are listed, each with quantity 1
  const cartItems = page.locator('[data-test="inventory-item"]');
  await expect(cartItems).toHaveCount(2);
  await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText([
    'Sauce Labs Backpack',
    'Sauce Labs Bike Light',
  ]);
  await expect(page.locator('[data-test="item-quantity"]')).toHaveText(['1', '1']);

  // ASSUMPTION: prices in the cart match the catalog prices
  await expect(page.locator('[data-test="inventory-item-price"]')).toHaveText(['$29.99', '$9.99']);
});
