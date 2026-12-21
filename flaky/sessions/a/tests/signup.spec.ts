import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('a visitor can create an account', async ({ page }) => {
  // A random shopperN often collided with seeded accounts (shopper1, shopper4, ...); use a unique name.
  const username = `shopper-${randomUUID().slice(0, 12)}`;
  await page.goto('/signup');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Email').fill(`${username}@example.com`);
  await page.getByLabel('Password').fill('s3cure-pass');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: `Welcome, ${username}!` })).toBeVisible();
});
