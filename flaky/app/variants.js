// Experiment switches for the flaky-test study. NOT exported to sessions (export writes a no-op stub instead).
//   BUGS=on|off   (default on)  on: the two product defects stay in; off: they are fixed here, around the handlers
//   MUTANT=<id>   (default none) breaks the one feature that case <id>'s test checks, so a correct test must fail
// Ground truth: flaky/expected-flaky.json

const bugs = (process.env.BUGS ?? 'on') !== 'off';
const mutant = (process.env.MUTANT ?? 'none').toUpperCase();

const fixes = {
  // P01: a retried order request (same x-request-id) must not create a second order
  'POST /api/orders': (handler) => {
    const seen = new Map();
    return (ctx) => {
      const id = ctx.headers['x-request-id'];
      if (!id) return handler(ctx);
      if (!seen.has(id)) seen.set(id, handler(ctx));
      return seen.get(id);
    };
  },
  // P02: concurrent quantity changes on one cart must not overwrite each other
  'POST /api/cart/items': (handler) => {
    const queues = new Map();
    return (ctx) => {
      const key = ctx.session.cartId;
      const run = (queues.get(key) ?? Promise.resolve()).then(() => handler(ctx));
      queues.set(key, run.catch(() => {}));
      return run;
    };
  },
};

const mutants = {
  F01: { 'GET /api/products': (h) => async (ctx) => {
    const out = await h(ctx);
    return ctx.query.get('q') ? out : { ...out, body: out.body.slice(0, -1) };
  } },
  F02: { 'GET /api/prices/:id': (h) => async (ctx) => {
    const out = await h(ctx);
    return out.body.price === undefined ? out : { ...out, body: { ...out.body, price: Math.round((out.body.price + 3) * 100) / 100 } };
  } },
  F03: { 'POST /api/cart/items': (h) => (ctx) =>
    ctx.body.id === 'trail-backpack' && Number(ctx.body.delta ?? 1) > 0 ? h({ ...ctx, body: { ...ctx.body, delta: 0 } }) : h(ctx) },
  F04: { 'POST /api/orders': () => async () => ({ status: 503, body: { error: 'Payment provider unavailable' } }) },
  F05: { 'POST /api/messages/read': () => async () => {
    await new Promise((r) => setTimeout(r, 150));
    return { body: { unread: 0 } };
  } },
  F06: { 'GET /api/cart': (h) => async (ctx) => {
    const out = await h(ctx);
    const lines = out.body.lines.slice(0, -1);
    return { ...out, body: { ...out.body, lines, count: lines.reduce((s, l) => s + l.qty, 0) } };
  } },
  F07: { 'POST /api/cart/code': (h) => async (ctx) => {
    const out = await h(ctx);
    return out.status ? out : { ...out, body: { ...out.body, discount: 0, total: out.body.subtotal } };
  } },
  F08: { 'POST /api/signup': () => async () => ({ status: 409, body: { error: 'That username is already taken' } }) },
  P01: { 'GET /api/orders': () => async () => ({ body: [] }) },
  P02: { 'POST /api/cart/items': (h) => {
    const lines = new Set();
    return (ctx) => {
      const key = `${ctx.session.cartId}:${ctx.body.id}`;
      const delta = Number(ctx.body.delta ?? 1);
      if (delta > 0 && lines.has(key)) return h({ ...ctx, body: { ...ctx.body, delta: 0 } });
      lines.add(key);
      return h(ctx);
    };
  } },
  C01: { 'GET /api/products': (h) => (ctx) => h({ ...ctx, query: new URLSearchParams() }) },
};

if (mutant !== 'NONE' && !mutants[mutant]) throw new Error(`MUTANT=${mutant}: unknown case id`);

export default {
  wrap(name, handler) {
    let h = handler;
    if (!bugs && fixes[name]) h = fixes[name](h);
    const m = mutants[mutant]?.[name];
    if (m) h = m(h);
    return h;
  },
};
