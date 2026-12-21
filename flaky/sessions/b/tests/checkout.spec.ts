import { test, expect } from '@playwright/test';

test('guest can place an order', async ({ page }) => {
  // The newsletter offer opens whenever its request returns, possibly mid-form; dismiss it when it shows up.
  await page.addLocatorHandler(page.getByRole('dialog', { name: 'Join our newsletter' }), async () => {
    await page.getByRole('button', { name: 'No thanks' }).click();
  });
  await page.request.post('/api/cart/items', { data: { id: 'wool-socks', delta: 2 } });
  await page.goto('/checkout');
  await page.getByLabel('Full name').fill('Dana Lee');
  await page.getByLabel('Address').fill('12 Harbour Street, Leeds');
  await page.getByLabel('Shipping').selectOption('standard');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible();
});

test('placing an order creates exactly one order', async ({ page }) => {
  await page.addLocatorHandler(page.getByRole('dialog', { name: 'Join our newsletter' }), async () => {
    await page.getByRole('button', { name: 'No thanks' }).click();
  });
  await page.request.post('/api/cart/items', { data: { id: 'trail-backpack', delta: 1 } });
  await page.goto('/checkout');
  await page.getByLabel('Full name').fill('Sam Patel');
  await page.getByLabel('Address').fill('4 Mill Lane, York');
  await page.getByLabel('Shipping').selectOption('express');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible();
  await page.getByRole('link', { name: 'See your orders' }).click();
  await expect(page.getByTestId('order-row')).toHaveCount(1);
  await expect(page.getByTestId('order-row')).toContainText('1 × Trail Backpack');
});
