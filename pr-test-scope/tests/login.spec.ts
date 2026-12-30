import { test, expect } from '@playwright/test';

test('an existing customer can sign in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('demo@shop.test');
  await page.getByLabel('Password').fill('demo1234');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('account')).toHaveText('Signed in as demo');
});

test('a wrong password shows an error', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('demo@shop.test');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toHaveText('Email or password is incorrect');
});
