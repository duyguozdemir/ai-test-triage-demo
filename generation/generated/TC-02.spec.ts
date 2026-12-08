import { test, expect } from '@playwright/test';

test('TC-02 Ürünleri fiyata göre artan sıralama', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Precondition: user is logged in and on the product list page
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.locator('[data-test="inventory-item"]').first()).toBeVisible();

  // Steps: open the sort menu and select "Price (low to high)"
  const sortSelect = page.locator('[data-test="product-sort-container"]');
  await expect(sortSelect).toBeVisible();
  await sortSelect.selectOption({ label: 'Price (low to high)' });
  await expect(sortSelect).toHaveValue('lohi');

  // Expected: first item is "Sauce Labs Onesie" ($7.99), last is "Sauce Labs Fleece Jacket" ($49.99)
  const items = page.locator('[data-test="inventory-item"]');
  const names = page.locator('[data-test="inventory-item-name"]');
  const prices = page.locator('[data-test="inventory-item-price"]');

  await expect(items).toHaveCount(6);
  await expect(names.first()).toHaveText('Sauce Labs Onesie');
  await expect(prices.first()).toHaveText('$7.99');
  await expect(names.last()).toHaveText('Sauce Labs Fleece Jacket');
  await expect(prices.last()).toHaveText('$49.99');

  // Expected: each product's price is not smaller than the previous one
  const priceTexts = await prices.allTextContents();
  const values = priceTexts.map((t) => parseFloat(t.replace('$', '')));
  expect(values).toHaveLength(6);
  for (let i = 1; i < values.length; i++) {
    expect(values[i]).toBeGreaterThanOrEqual(values[i - 1]);
  }
});
