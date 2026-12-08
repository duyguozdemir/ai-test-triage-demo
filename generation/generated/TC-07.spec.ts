import { test, expect } from '@playwright/test';

test('TC-07 Ürün detay sayfası', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Precondition: user is logged in
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/.*inventory\.html/);

  // Pick the first product in the list and capture its info from the list
  const firstItem = page.locator('[data-test="inventory-item"]').first();
  const listName = (await firstItem.locator('[data-test="inventory-item-name"]').innerText()).trim();
  const listDesc = (await firstItem.locator('[data-test="inventory-item-desc"]').innerText()).trim();
  const listPrice = (await firstItem.locator('[data-test="inventory-item-price"]').innerText()).trim();
  const listImgSrc = await firstItem.locator('img.inventory_item_img').getAttribute('src');

  expect(listName).not.toBe('');

  // Step: click on the product name
  await firstItem.locator('[data-test="inventory-item-name"]').click();

  // Expected: product detail page opens
  await expect(page).toHaveURL(/.*inventory-item\.html\?id=\d+/);
  await expect(page.locator('[data-test="back-to-products"]')).toBeVisible();

  // Expected: information displayed is correct (matches the list)
  // ASSUMPTION: "correct information" means name, description and price match the list, and the image and Add to cart button are shown
  await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText(listName);
  await expect(page.locator('[data-test="inventory-item-desc"]')).toHaveText(listDesc);
  await expect(page.locator('[data-test="inventory-item-price"]')).toHaveText(listPrice);

  const detailImg = page.locator('img.inventory_details_img');
  await expect(detailImg).toBeVisible();
  await expect(detailImg).toHaveAttribute('src', listImgSrc ?? '');

  await expect(page.locator('[data-test="add-to-cart"]')).toBeVisible();
});
