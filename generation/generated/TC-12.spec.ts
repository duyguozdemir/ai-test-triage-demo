import { test, expect } from '@playwright/test';

test('TC-12 Menüden "About" sayfasına gitme', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Precondition: user is logged in and on the products list page
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.locator('[data-test="inventory-container"]')).toBeVisible();

  // Step 1: click the menu icon at the top left
  await page.getByRole('button', { name: 'Open Menu' }).click();
  await expect(page.locator('.bm-menu-wrap')).toBeVisible();

  // Step 2: click the "About" option
  const aboutLink = page.locator('[data-test="about-sidebar-link"]');
  await expect(aboutLink).toBeVisible();
  await aboutLink.click();

  // ASSUMPTION: The user is navigated to the Sauce Labs website (saucelabs.com) via the About link.
  await expect(page).toHaveURL(/saucelabs\.com/);
  // ASSUMPTION: The user has left the SauceDemo app, so the inventory page is no longer the current page.
  await expect(page).not.toHaveURL(/saucedemo\.com/);
});
