import { test, expect } from '@playwright/test';

test('TC-10 Ürünleri isme göre Z-A sıralama', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Precondition: user is logged in and on the products list page
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.locator('[data-test="inventory-item-name"]').first()).toBeVisible();

  // Step 1 & 2: open the sort menu and choose "Name (Z to A)"
  const sortSelect = page.locator('[data-test="product-sort-container"]');
  await expect(sortSelect).toBeVisible();
  await sortSelect.selectOption({ label: 'Name (Z to A)' });

  // ASSUMPTION: the selected sort option is "Name (Z to A)" (value "za")
  await expect(sortSelect).toHaveValue('za');

  // ASSUMPTION: products are displayed in descending alphabetical order by name
  const names = await page.locator('[data-test="inventory-item-name"]').allTextContents();
  expect(names.length).toBeGreaterThan(1);
  const expected = [...names].sort((a, b) => b.localeCompare(a));
  expect(names).toEqual(expected);
});
