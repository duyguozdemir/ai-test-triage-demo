import { test, expect } from '@playwright/test';

test('marking all messages as read clears the unread count', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('unread-count')).toHaveText('3');
  const marked = page.waitForResponse(
    (r) => r.url().endsWith('/api/messages/read') && r.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Mark all as read' }).click();
  await marked;
  await expect(page.getByText('All caught up')).toBeVisible();
  const summary = await (await page.request.get('/api/messages/summary')).json();
  expect(summary.unread).toBe(0);
});
