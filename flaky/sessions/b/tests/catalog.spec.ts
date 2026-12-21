import { test, expect } from '@playwright/test';

test('catalog lists every product', async ({ page }) => {
  await page.goto('/');
  const cards = page.getByRole('list', { name: 'Products' }).getByRole('listitem');
  await expect(cards).toHaveCount(6);
});

test('backpack can be added to the cart from the catalog', async ({ page }) => {
  await page.goto('/');
  // Backpack and Bike Light tie on popularity, so their order isn't fixed: pick the backpack card by name.
  const backpack = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Trail Backpack' }) });
  await backpack.getByRole('button', { name: 'Add to cart' }).click();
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
