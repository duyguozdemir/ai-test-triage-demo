import { test, expect } from '@playwright/test';

test('marking all messages as read clears the unread count', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('unread-count')).toHaveText('3');
  await page.getByRole('button', { name: 'Mark all as read' }).click();
  await expect(page.getByText('All caught up')).toBeVisible();
  // 'All caught up' appears after a local animation; the badge is only set from the server's reply.
  await expect(page.getByTestId('unread-count')).toHaveText('0');
  const summary = await (await page.request.get('/api/messages/summary')).json();
  expect(summary.unread).toBe(0);
});
