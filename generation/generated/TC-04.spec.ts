import { test, expect } from '@playwright/test';

test('TC-04 Çıkış yapma ve oturum kontrolü', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Precondition: user is logged in and on the inventory page
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/.*inventory\.html/);
  await expect(page.locator('[data-test="inventory-list"]')).toBeVisible();

  // Step 1: click the hamburger menu icon
  await page.getByRole('button', { name: 'Open Menu' }).click();

  // Step 2: click "Logout"
  await page.locator('[data-test="logout-sidebar-link"]').click();

  // Expected after step 2: login page is displayed, Login button visible
  await expect(page).toHaveURL('https://www.saucedemo.com/');
  await expect(page.locator('[data-test="login-button"]')).toBeVisible();

  // Step 3: navigate directly to /inventory.html
  await page.goto('https://www.saucedemo.com/inventory.html');

  // Expected after step 3: inventory is not shown, error message is displayed
  await expect(page.locator('[data-test="inventory-list"]')).toHaveCount(0);
  await expect(page.locator('[data-test="error"]')).toBeVisible();
  await expect(page.locator('[data-test="error"]')).toContainText(
    "Epic sadface: You can only access '/inventory.html' when you are logged in."
  );
  await expect(page.locator('[data-test="login-button"]')).toBeVisible();
});
