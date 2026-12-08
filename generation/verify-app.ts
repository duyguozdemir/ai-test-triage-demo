/**
 * Step 1: which behaviors actually differ between standard_user and problem_user?
 * Run: npx tsx generation/verify-app.ts
 *
 * Collects the same observations for both users and prints the ones that differ.
 * Only bugs confirmed here are used in manual-cases.xlsx / expected-generation.json.
 */
import { chromium, type Page } from '@playwright/test';

const BASE = 'https://www.saucedemo.com';
const ITEMS = [
  'sauce-labs-backpack',
  'sauce-labs-bike-light',
  'sauce-labs-bolt-t-shirt',
  'sauce-labs-fleece-jacket',
  'sauce-labs-onesie',
  'test.allthethings()-t-shirt-(red)',
];

async function login(page: Page, user: string) {
  await page.goto(BASE);
  await page.locator('[data-test="username"]').fill(user);
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();
  await page.waitForURL(/inventory/);
}

const names = (page: Page) => page.locator('[data-test="inventory-item-name"]').allInnerTexts();
const prices = (page: Page) => page.locator('[data-test="inventory-item-price"]').allInnerTexts();
const badge = async (page: Page) =>
  (await page.locator('[data-test="shopping-cart-badge"]').count())
    ? await page.locator('[data-test="shopping-cart-badge"]').innerText()
    : '0';

type Scenario = (page: Page, o: Record<string, unknown>) => Promise<void>;

const scenarios: Record<string, Scenario> = {
  async inventory(page, o) {
    o['login → URL'] = new URL(page.url()).pathname;
    o['inventory title'] = await page.locator('[data-test="title"]').innerText();
    o['product names (default A-Z)'] = await names(page);
    o['product prices (default)'] = (await prices(page)).join(' ');
    const imgs = await page.locator('.inventory_item_img img').evaluateAll((els) =>
      els.map((e) => (e as HTMLImageElement).getAttribute('src')),
    );
    o['distinct image srcs'] = new Set(imgs).size;
  },
  async sorting(page, o) {
    for (const [value, label] of [['az', 'A-Z'], ['za', 'Z-A'], ['lohi', 'price low→high'], ['hilo', 'price high→low']]) {
      await page.locator('[data-test="product-sort-container"]').selectOption(value);
      o[`sort ${label} → names`] = (await names(page)).map((n) => n.slice(0, 14)).join(' | ');
      o[`sort ${label} → prices`] = (await prices(page)).join(' ');
    }
  },
  async addRemove(page, o) {
    const addable: string[] = [];
    for (const id of ITEMS) {
      const before = Number(await badge(page));
      await page.locator(`[data-test="add-to-cart-${id}"]`).click();
      if (Number(await badge(page)) === before + 1) addable.push(id);
    }
    o['items addable from inventory'] = addable;
    o['badge after clicking all 6 add buttons'] = await badge(page);
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.waitForURL(/cart\.html/);
    await page.locator('[data-test="checkout"]').waitFor();
    o['cart page items'] = await page.locator('.cart_item [data-test="inventory-item-name"]').allInnerTexts();
    await page.goto(`${BASE}/inventory.html`);
    const removable: string[] = [];
    for (const id of ITEMS) {
      const btn = page.locator(`[data-test="remove-${id}"]`);
      if (!(await btn.count())) continue;
      const before = Number(await badge(page));
      await btn.click();
      if (Number(await badge(page)) === before - 1) removable.push(id);
    }
    o['items removable from inventory'] = removable;
  },
  async cartRemove(page, o) {
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.waitForURL(/cart\.html/);
    await page.locator('[data-test="remove-sauce-labs-backpack"]').click();
    o['remove on cart page → items left'] = await page.locator('.cart_item').count();
    o['remove on cart page → badge'] = await badge(page);
  },
  async detail(page, o) {
    await page.locator('[data-test="inventory-item-name"]').filter({ hasText: 'Sauce Labs Backpack' }).click();
    await page.waitForURL(/inventory-item/);
    await page.locator('[data-test="back-to-products"]').waitFor();
    o['click Backpack → detail URL'] = new URL(page.url()).search;
    o['click Backpack → detail name'] = await page.locator('[data-test="inventory-item-name"]').innerText();
    o['click Backpack → detail price'] = await page.locator('[data-test="inventory-item-price"]').innerText();
    await page.locator('[data-test="add-to-cart"]').click();
    o['detail add-to-cart → badge'] = await badge(page);
    await page.locator('[data-test="remove"]').click();
    o['detail remove → badge'] = await badge(page);
    await page.locator('[data-test="back-to-products"]').click();
    await page.waitForURL(/inventory\.html/);
    o['back to products → URL'] = new URL(page.url()).pathname;
  },
  async checkout(page, o) {
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.locator('[data-test="checkout"]').click();
    await page.locator('[data-test="firstName"]').fill('Ayşe');
    await page.locator('[data-test="lastName"]').fill('Yılmaz');
    await page.locator('[data-test="postalCode"]').fill('34000');
    o['checkout field values'] = {
      firstName: await page.locator('[data-test="firstName"]').inputValue(),
      lastName: await page.locator('[data-test="lastName"]').inputValue(),
      postalCode: await page.locator('[data-test="postalCode"]').inputValue(),
    };
    await page.locator('[data-test="continue"]').click();
    o['after Continue → URL'] = new URL(page.url()).pathname;
    o['checkout error'] = (await page.locator('[data-test="error"]').count())
      ? await page.locator('[data-test="error"]').innerText()
      : null;
  },
  async checkoutEmpty(page, o) {
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.locator('[data-test="checkout"]').click();
    await page.locator('[data-test="continue"]').click();
    o['empty checkout form → error'] = await page.locator('[data-test="error"]').innerText();
  },
  async cancelCheckout(page, o) {
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.locator('[data-test="checkout"]').click();
    await page.locator('[data-test="cancel"]').click();
    o['cancel on checkout step 1 → URL'] = new URL(page.url()).pathname;
  },
  async menu(page, o) {
    await page.locator('#react-burger-menu-btn').click();
    o['About link href'] = await page.locator('[data-test="about-sidebar-link"]').getAttribute('href');
    await page.locator('[data-test="logout-sidebar-link"]').click();
    await page.locator('[data-test="login-button"]').waitFor();
    o['logout → URL'] = new URL(page.url()).pathname;
    o['logout → login button visible'] = await page.locator('[data-test="login-button"]').isVisible();
    await page.goto(`${BASE}/inventory.html`);
    o['inventory after logout → error'] = await page.locator('[data-test="error"]').innerText();
  },
  async resetState(page, o) {
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('#react-burger-menu-btn').click();
    await page.locator('[data-test="reset-sidebar-link"]').click();
    o['reset app state → badge'] = await badge(page);
  },
};

async function observe(user: string): Promise<Record<string, unknown>> {
  const browser = await chromium.launch();
  const o: Record<string, unknown> = {};
  for (const [name, fn] of Object.entries(scenarios)) {
    const page = await (await browser.newContext()).newPage();
    page.setDefaultTimeout(5_000);
    try {
      await login(page, user);
      await fn(page, o);
    } catch (e) {
      o[`${name} ERROR`] = (e as Error).message.split('\n')[0];
    } finally {
      await page.context().close();
    }
  }
  await browser.close();
  return o;
}

const [std, prob] = await Promise.all([observe('standard_user'), observe('problem_user')]);
const fmt = (v: unknown) => JSON.stringify(v);
console.log('\n=== DIFFERENCES (standard_user vs problem_user) ===');
for (const k of new Set([...Object.keys(std), ...Object.keys(prob)])) {
  if (fmt(std[k]) !== fmt(prob[k])) console.log(`✗ ${k}\n    standard: ${fmt(std[k])}\n    problem : ${fmt(prob[k])}`);
}
console.log('\n=== SAME FOR BOTH ===');
for (const k of Object.keys(std)) if (fmt(std[k]) === fmt(prob[k])) console.log(`✓ ${k}: ${fmt(std[k])}`);
