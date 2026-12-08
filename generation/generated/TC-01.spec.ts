import { test, expect } from '@playwright/test';

test('TC-01 Geçerli kullanıcı ile başarılı giriş', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Precondition: user is on the login page
  await page.goto('https://www.saucedemo.com');
  await expect(page.locator('[data-test="login-button"]')).toBeVisible();

  // Step 1: enter valid username
  await page.locator('[data-test="username"]').fill(username);

  // Step 2: enter valid password
  await page.locator('[data-test="password"]').fill(password);

  // Step 3: click Login
  await page.locator('[data-test="login-button"]').click();

  // Expected: redirected to /inventory.html
  await expect(page).toHaveURL(/\/inventory\.html$/);

  // Expected: page title shows "Products"
  await expect(page.locator('[data-test="title"]')).toHaveText('Products');

  // Expected: 6 products are listed
  await expect(page.locator('[data-test="inventory-item"]')).toHaveCount(6);
});
