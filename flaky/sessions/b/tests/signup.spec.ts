import { test, expect } from '@playwright/test';

test('a visitor can create an account', async ({ page }) => {
  // shopper1, shopper4, ... are seeded accounts; use a name no other run or account can hold.
  const username = `shopper-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  await page.goto('/signup');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Email').fill(`${username}@example.com`);
  await page.getByLabel('Password').fill('s3cure-pass');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: `Welcome, ${username}!` })).toBeVisible();
});
