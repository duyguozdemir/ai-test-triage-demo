import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

// Each test uses its own code, so the tests don't depend on each other or on run order.
const uniqueCode = (prefix: string) => `${prefix}-${randomUUID().slice(0, 8)}`.toUpperCase();

test('a new discount code can be created', async ({ page }) => {
  const code = uniqueCode('WELCOME');
  await page.goto('/dashboard');
  await page.getByLabel('Code', { exact: true }).fill(code);
  await page.getByLabel('Discount (%)').fill('10');
  await page.getByRole('button', { name: 'Create code' }).click();
  await expect(page.getByRole('row', { name: `${code} 10% Active` })).toBeVisible();
});

test('a discount code lowers the cart total', async ({ page }) => {
  const code = uniqueCode('SAVE');
  const created = await page.request.post('/api/codes', { data: { code, percent: 10 } });
  expect(created.status()).toBe(201);
  await page.goto('/product/fleece-jacket');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByText('Added to your cart')).toBeVisible();
  await page.goto('/cart');
  await page.getByLabel('Discount code').fill(code);
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByTestId('total')).toHaveText('$44.99');
});
