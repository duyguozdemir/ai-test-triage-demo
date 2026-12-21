import { test, expect } from '@playwright/test';

test('catalog lists every product', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1500);
  const cards = page.getByRole('list', { name: 'Products' }).getByRole('listitem');
  expect(await cards.count()).toBe(6);
});

test('backpack can be added to the cart from the catalog', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add to cart' }).first().click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await page.goto('/cart');
  await expect(page.getByTestId('cart-line')).toHaveCount(1);
  await expect(page.getByTestId('cart-line')).toContainText('Trail Backpack');
});

test('search narrows the product list', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Search products').fill('light');
  const cards = page.getByRole('list', { name: 'Products' }).getByRole('listitem');
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText('Bike Light');
});
