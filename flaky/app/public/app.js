export const money = (n) => `$${Number(n).toFixed(2)}`;

export async function api(path, { method = 'GET', body, headers = {}, signal } = {}) {
  const res = await fetch(path, {
    method,
    headers: body ? { 'content-type': 'application/json', ...headers } : headers,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error ?? `Request failed (${res.status})`), { status: res.status });
  return data;
}

export async function submit(path, body, { timeouts = [0] } = {}) {
  const requestId = crypto.randomUUID();
  for (let attempt = 0; ; attempt++) {
    const controller = new AbortController();
    const limit = timeouts[attempt] ?? 0;
    const timer = limit ? setTimeout(() => controller.abort(), limit) : null;
    try {
      return await api(path, { method: 'POST', body, headers: { 'x-request-id': requestId }, signal: controller.signal });
    } catch (err) {
      if (err.name !== 'AbortError' || attempt + 1 >= timeouts.length) throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
}

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') node.textContent = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (v !== false && v !== undefined && v !== null) node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children) node.append(c);
  return node;
}

export function setCartCount(count) {
  const badge = document.querySelector('[data-testid="cart-count"]');
  if (badge) badge.textContent = String(count);
}

export async function renderHeader() {
  const header = document.querySelector('header');
  if (!header) return;
  header.replaceChildren(
    el('a', { href: '/', class: 'brand', text: 'Northwind Outfitters' }),
    el(
      'nav',
      { 'aria-label': 'Main' },
      el('a', { href: '/', text: 'Shop' }),
      el('a', { href: '/cart' }, 'Cart ', el('span', { class: 'badge', 'data-testid': 'cart-count', text: '0' })),
      el('a', { href: '/orders', text: 'Orders' }),
      el('a', { href: '/dashboard', text: 'Dashboard' }),
      el('span', { class: 'account', 'data-testid': 'account' }),
    ),
  );
  const [me, cart] = await Promise.all([api('/api/me'), api('/api/cart')]);
  setCartCount(cart.count);
  const account = header.querySelector('[data-testid="account"]');
  if (me.username) account.textContent = `Signed in as ${me.username}`;
  else account.replaceChildren(el('a', { href: '/login', text: 'Sign in' }), ' · ', el('a', { href: '/signup', text: 'Create account' }));
}

export function showError(target, err) {
  target.textContent = err?.message ?? String(err);
  target.hidden = false;
}
