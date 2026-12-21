import { test, expect } from '@playwright/test';

test('product page shows name and price', async ({ page }) => {
  await page.goto('/product/fleece-jacket');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fleece Jacket');
  await expect(page.getByTestId('price')).toHaveText('$49.99');
});
