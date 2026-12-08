import { test, expect } from '@playwright/test';

test('TC-08 Ürün görselleri düzgün görünmeli', async ({ page }) => {
  const username = process.env.SAUCE_USER ?? 'standard_user';
  const password = 'secret_sauce';

  // Precondition: log in so the product list is open
  await page.goto('https://www.saucedemo.com');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();

  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.locator('[data-test="inventory-list"]')).toBeVisible();

  // Step: check the images in the product list
  const items = page.locator('[data-test="inventory-item"]');
  const itemCount = await items.count();
  expect(itemCount).toBeGreaterThan(0);

  const images = page.locator('[data-test="inventory-item"] .inventory_item_img img');
  await expect(images).toHaveCount(itemCount);

  const srcs: string[] = [];

  for (let i = 0; i < itemCount; i++) {
    const img = images.nth(i);

    // Image is visible on the page
    await expect(img).toBeVisible();

    // Image has a non-empty src and alt text
    await expect(img).toHaveAttribute('src', /\S+/);
    await expect(img).toHaveAttribute('alt', /\S+/);

    // Image is actually loaded and rendered (not broken)
    await expect
      .poll(
        async () =>
          img.evaluate((el) => {
            const image = el as HTMLImageElement;
            return image.complete && image.naturalWidth > 0 && image.naturalHeight > 0;
          }),
        { message: `Image #${i + 1} should be loaded correctly` }
      )
      .toBe(true);

    // Image has a real rendered size
    const box = await img.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThan(0);
    expect(box!.height).toBeGreaterThan(0);

    srcs.push((await img.getAttribute('src')) ?? '');
  }

  // ASSUMPTION: "displayed properly" also means each product shows its own distinct image
  expect(new Set(srcs).size).toBe(srcs.length);
});
