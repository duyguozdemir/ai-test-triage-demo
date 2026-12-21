import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(here, 'public');
const port = Number(process.env.PORT ?? 4317);

let extension = { wrap: (_name, handler) => handler };
try {
  extension = (await import('./variants.js')).default;
} catch (err) {
  if (err.code !== 'ERR_MODULE_NOT_FOUND') throw err;
}

const between = (min, max) => min + Math.random() * (max - min);
const pause = (min, max) => new Promise((resolve) => setTimeout(resolve, between(min, max)));

function createTable(readMs, writeMs) {
  const rows = new Map();
  return {
    async get(key) {
      await pause(...readMs);
      const row = rows.get(key);
      return row === undefined ? undefined : structuredClone(row);
    },
    async set(key, value) {
      const copy = structuredClone(value);
      await pause(...writeMs);
      rows.set(key, copy);
    },
    async all() {
      await pause(...readMs);
      return [...rows.values()].map((row) => structuredClone(row));
    },
    seed(key, value) {
      rows.set(key, value);
    },
  };
}

const catalog = [
  { id: 'trail-backpack', name: 'Trail Backpack', price: 29.99, sold: 120 },
  { id: 'bike-light', name: 'Bike Light', price: 9.99, sold: 120 },
  { id: 'cotton-tshirt', name: 'Cotton T-Shirt', price: 15.99, sold: 85 },
  { id: 'fleece-jacket', name: 'Fleece Jacket', price: 49.99, sold: 64 },
  { id: 'water-bottle', name: 'Water Bottle', price: 12.0, sold: 51 },
  { id: 'wool-socks', name: 'Wool Socks', price: 7.99, sold: 33 },
];
const productById = new Map(catalog.map((p) => [p.id, p]));
const shippingRates = [
  { id: 'standard', label: 'Standard (3-5 days)', price: 0 },
  { id: 'express', label: 'Express (1 day)', price: 9.5 },
];

const carts = createTable([2, 15], [20, 120]);
const users = createTable([5, 20], [5, 20]);
const orders = createTable([5, 20], [5, 20]);
const codes = createTable([5, 20], [5, 20]);
const inbox = createTable([5, 20], [5, 20]);
const sessions = new Map();

for (const n of [1, 4, 6, 7, 11, 13, 15, 18]) {
  users.seed(`shopper${n}`, { username: `shopper${n}`, email: `shopper${n}@example.com`, password: 'welcome1', cartId: `cart-shopper${n}` });
}
users.seed('demo', { username: 'demo', email: 'demo@shop.test', password: 'demo1234', cartId: 'cart-demo' });

const services = {
  async listProducts() {
    await pause(200, 2500);
    return [...catalog].sort(() => Math.random() - 0.5);
  },
  async searchProducts(q) {
    await pause(200, 900);
    return [...catalog].sort(() => Math.random() - 0.5).filter((p) => p.name.toLowerCase().includes(q));
  },
  async productDetails(id) {
    await pause(100, 900);
    return productById.get(id);
  },
  async currentPrice(id) {
    await pause(250, 1250);
    return productById.get(id)?.price;
  },
  async stockFor(id) {
    await pause(0, 300);
    return productById.has(id) ? 25 : 0;
  },
  async charge(amount) {
    await pause(200, 1400);
    return { ok: amount > 0, reference: crypto.randomUUID().slice(0, 8) };
  },
  async shippingOptions() {
    await pause(300, 1200);
    return shippingRates;
  },
  async newsletterOffer() {
    await pause(200, 2000);
    return { title: 'Join our newsletter', text: 'Get 10% off your next order.' };
  },
  async markInboxRead() {
    await pause(150, 800);
  },
  async checkPassword(user, password) {
    await pause(200, 3000);
    return Boolean(user) && user.password === password;
  },
  async registerCode() {
    await pause(600, 2400);
  },
};

const money = (n) => Math.round(n * 100) / 100;

async function cartView(session) {
  const cart = (await carts.get(session.cartId)) ?? { items: {}, code: null };
  const lines = Object.entries(cart.items).map(([id, qty]) => {
    const p = productById.get(id);
    return { id, name: p.name, price: p.price, qty, total: money(p.price * qty) };
  });
  const subtotal = money(lines.reduce((s, l) => s + l.total, 0));
  const discount = cart.code ? money((subtotal * cart.code.percent) / 100) : 0;
  return { lines, count: lines.reduce((s, l) => s + l.qty, 0), subtotal, code: cart.code?.code ?? null, discount, total: money(subtotal - discount) };
}

const owner = (session) => session.username ?? session.id;

const routes = [];
function route(key, handler) {
  const [method, pattern] = key.split(' ');
  const names = [];
  const regex = new RegExp('^' + pattern.replace(/:(\w+)/g, (_m, n) => (names.push(n), '([^/]+)')) + '$');
  routes.push({ method, regex, names, handler: extension.wrap(key, handler) });
}

route('GET /api/products', async ({ query }) => {
  const q = (query.get('q') ?? '').trim().toLowerCase();
  const rows = q ? await services.searchProducts(q) : await services.listProducts();
  rows.sort((a, b) => b.sold - a.sold);
  return { body: rows.map(({ id, name, price }) => ({ id, name, price })) };
});

route('GET /api/products/:id', async ({ params }) => {
  const p = await services.productDetails(params.id);
  if (!p) return { status: 404, body: { error: 'Product not found' } };
  return { body: { id: p.id, name: p.name, description: `${p.name}, built to last.` } };
});

route('GET /api/prices/:id', async ({ params }) => {
  const price = await services.currentPrice(params.id);
  if (price === undefined) return { status: 404, body: { error: 'Product not found' } };
  return { body: { id: params.id, price } };
});

route('GET /api/cart', async ({ session }) => ({ body: await cartView(session) }));

route('POST /api/cart/items', async ({ session, body }) => {
  const id = String(body.id ?? '');
  const delta = Number(body.delta ?? 1);
  const stock = await services.stockFor(id);
  if (!stock) return { status: 404, body: { error: 'Product not found' } };
  const cart = (await carts.get(session.cartId)) ?? { items: {}, code: null };
  const qty = (cart.items[id] ?? 0) + delta;
  if (qty > 0) cart.items[id] = Math.min(qty, stock);
  else delete cart.items[id];
  await carts.set(session.cartId, cart);
  return { body: await cartView(session) };
});

route('DELETE /api/cart/items/:id', async ({ session, params }) => {
  const cart = (await carts.get(session.cartId)) ?? { items: {}, code: null };
  delete cart.items[params.id];
  await carts.set(session.cartId, cart);
  return { body: await cartView(session) };
});

route('DELETE /api/cart', async ({ session }) => {
  await carts.set(session.cartId, { items: {}, code: null });
  return { body: await cartView(session) };
});

route('POST /api/cart/code', async ({ session, body }) => {
  const name = String(body.code ?? '').trim().toUpperCase();
  const code = await codes.get(name);
  if (!code?.active) return { status: 400, body: { error: 'This code is not valid' } };
  const cart = (await carts.get(session.cartId)) ?? { items: {}, code: null };
  cart.code = { code: name, percent: code.percent };
  await carts.set(session.cartId, cart);
  return { body: await cartView(session) };
});

route('GET /api/shipping-options', async () => ({ body: await services.shippingOptions() }));

route('GET /api/newsletter', async () => ({ body: await services.newsletterOffer() }));

route('POST /api/orders', async ({ session, body }) => {
  const view = await cartView(session);
  if (!view.lines.length) return { status: 400, body: { error: 'Your cart is empty' } };
  if (!body.name || !body.address) return { status: 400, body: { error: 'Name and address are required' } };
  const shipping = shippingRates.find((o) => o.id === body.shipping) ?? shippingRates[0];
  const total = money(view.total + shipping.price);
  const payment = await services.charge(total);
  if (!payment.ok) return { status: 402, body: { error: 'Payment failed' } };
  const key = owner(session);
  const list = (await orders.get(key)) ?? [];
  const order = { id: `ORD-${1000 + list.length + 1}`, items: view.lines.map((l) => ({ name: l.name, qty: l.qty })), total, shipping: shipping.id, reference: payment.reference };
  list.push(order);
  await orders.set(key, list);
  return { body: order };
});

route('GET /api/orders', async ({ session }) => ({ body: (await orders.get(owner(session))) ?? [] }));

route('GET /api/messages', async ({ session }) => {
  const list = (await inbox.get(session.id)) ?? [];
  return { body: { messages: list, unread: list.filter((m) => !m.read).length } };
});

route('GET /api/messages/summary', async ({ session }) => {
  const list = (await inbox.get(session.id)) ?? [];
  return { body: { total: list.length, unread: list.filter((m) => !m.read).length } };
});

route('POST /api/messages/read', async ({ session }) => {
  await services.markInboxRead();
  const list = (await inbox.get(session.id)) ?? [];
  await inbox.set(session.id, list.map((m) => ({ ...m, read: true })));
  return { body: { unread: 0 } };
});

route('GET /api/codes', async () => {
  const list = await codes.all();
  return { body: list.sort((a, b) => a.code.localeCompare(b.code)) };
});

route('POST /api/codes', async ({ body }) => {
  const name = String(body.code ?? '').trim().toUpperCase();
  const percent = Number(body.percent);
  if (!/^[A-Z0-9-]{3,24}$/.test(name)) return { status: 400, body: { error: 'Use 3-24 letters, digits or dashes' } };
  if (!(percent > 0 && percent <= 50)) return { status: 400, body: { error: 'Discount must be between 1 and 50' } };
  await services.registerCode();
  await codes.set(name, { code: name, percent, active: true });
  return { status: 201, body: { code: name, percent } };
});

route('DELETE /api/codes/:code', async ({ params }) => {
  const name = params.code.toUpperCase();
  const existing = await codes.get(name);
  if (existing) await codes.set(name, { ...existing, active: false });
  return { body: { code: name, removed: Boolean(existing) } };
});

route('POST /api/signup', async ({ session, body }) => {
  const username = String(body.username ?? '').trim().toLowerCase();
  const email = String(body.email ?? '').trim().toLowerCase();
  const password = String(body.password ?? '');
  if (!/^[a-z0-9_.-]{3,40}$/.test(username)) return { status: 400, body: { error: 'Choose a username with 3-40 letters or digits' } };
  if (!email.includes('@')) return { status: 400, body: { error: 'Enter a valid email address' } };
  if (password.length < 8) return { status: 400, body: { error: 'Password must be at least 8 characters' } };
  if (await users.get(username)) return { status: 409, body: { error: 'That username is already taken' } };
  const user = { username, email, password, cartId: `cart-${username}` };
  await users.set(username, user);
  session.username = username;
  session.cartId = user.cartId;
  return { status: 201, body: { username } };
});

route('POST /api/login', async ({ session, body }) => {
  const email = String(body.email ?? '').trim().toLowerCase();
  const user = (await users.all()).find((u) => u.email === email);
  if (!(await services.checkPassword(user, body.password))) return { status: 401, body: { error: 'Email or password is incorrect' } };
  session.username = user.username;
  session.cartId = user.cartId;
  return { body: { username: user.username } };
});

route('GET /api/me', async ({ session }) => ({ body: { username: session.username ?? null } }));

const pages = {
  '/': 'index.html',
  '/cart': 'cart.html',
  '/checkout': 'checkout.html',
  '/orders': 'orders.html',
  '/dashboard': 'dashboard.html',
  '/signup': 'signup.html',
  '/login': 'login.html',
};
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

function sessionFor(req, res) {
  const sid = /(?:^|;\s*)sid=([\w-]+)/.exec(req.headers.cookie ?? '')?.[1];
  if (sid && sessions.has(sid)) return sessions.get(sid);
  const id = crypto.randomUUID();
  const session = { id, username: null, cartId: `cart-${id}` };
  sessions.set(id, session);
  inbox.seed(id, [
    { id: 1, from: 'Warehouse', subject: 'Stock count finished', read: false },
    { id: 2, from: 'Support', subject: 'Two tickets need a reply', read: false },
    { id: 3, from: 'Finance', subject: 'Monthly report is ready', read: false },
  ]);
  res.setHeader('Set-Cookie', `sid=${id}; Path=/; HttpOnly; SameSite=Lax`);
  return session;
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return {};
  }
}

function sendFile(res, file) {
  const full = path.join(publicDir, file);
  if (!full.startsWith(publicDir) || !fs.existsSync(full)) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    return res.end('Not found');
  }
  res.writeHead(200, { 'content-type': types[path.extname(full)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(full).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  const session = sessionFor(req, res);
  try {
    if (url.pathname.startsWith('/api/')) {
      for (const r of routes) {
        const m = r.method === req.method && r.regex.exec(url.pathname);
        if (!m) continue;
        const params = Object.fromEntries(r.names.map((n, i) => [n, decodeURIComponent(m[i + 1])]));
        const body = req.method === 'GET' ? {} : await readBody(req);
        const out = await r.handler({ params, query: url.searchParams, body, session, headers: req.headers });
        res.writeHead(out.status ?? 200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
        return res.end(JSON.stringify(out.body ?? {}));
      }
      res.writeHead(404, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Not found' }));
    }
    if (pages[url.pathname]) return sendFile(res, pages[url.pathname]);
    if (url.pathname.startsWith('/product/')) return sendFile(res, 'product.html');
    return sendFile(res, url.pathname.slice(1));
  } catch (err) {
    res.writeHead(500, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Something went wrong' }));
  }
});

server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;
server.listen(port, () => console.log(`Shop running on http://localhost:${port}`));
