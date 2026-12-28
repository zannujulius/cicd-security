import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { startServer } from './helpers.js';

let srv;
before(async () => {
  srv = await startServer();
});
after(() => srv.close());

describe('health', () => {
  it('reports ok when the database is reachable', async () => {
    const res = await srv.client().get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });
});

describe('auth', () => {
  const creds = { email: 'Alice@Example.com', name: 'Alice', password: 'supersecret1' };

  it('rejects protected routes without a session', async () => {
    assert.equal((await srv.client().get('/api/auth/me')).status, 401);
    assert.equal((await srv.client().get('/api/cart')).status, 401);
  });

  it('validates registration input', async () => {
    const res = await srv.client().post('/api/auth/register', { email: 'nope', password: '1' });
    assert.equal(res.status, 400);
  });

  it('registers, reads session, logs out, logs back in', async () => {
    const c = srv.client();
    const reg = await c.post('/api/auth/register', creds);
    assert.equal(reg.status, 201);
    assert.equal(reg.body.user.email, 'alice@example.com');
    assert.equal(reg.body.user.password_hash, undefined);
    assert.match(reg.headers.getSetCookie()[0], /HttpOnly/i);

    assert.equal((await c.get('/api/auth/me')).body.user.name, 'Alice');

    assert.equal((await c.post('/api/auth/logout')).status, 204);
    assert.equal((await c.get('/api/auth/me')).status, 401);

    const login = await c.post('/api/auth/login', { email: 'alice@example.com', password: creds.password });
    assert.equal(login.status, 200);
    assert.equal((await c.get('/api/auth/me')).status, 200);
  });

  it('rejects duplicate email and wrong password', async () => {
    assert.equal((await srv.client().post('/api/auth/register', creds)).status, 409);
    const bad = await srv.client().post('/api/auth/login', { email: 'alice@example.com', password: 'wrong' });
    assert.equal(bad.status, 401);
  });
});

describe('products', () => {
  it('requires login to add a product, but listing is public', async () => {
    const anon = srv.client();
    assert.equal((await anon.post('/api/products', { name: 'x', priceCents: 1 })).status, 401);
    assert.equal((await anon.get('/api/products')).status, 200);
  });

  it('creates and fetches a product, validating input', async () => {
    const c = srv.client();
    await c.post('/api/auth/login', { email: 'alice@example.com', password: 'supersecret1' });

    assert.equal((await c.post('/api/products', { name: '', priceCents: -5 })).status, 400);

    const created = await c.post('/api/products', { name: 'Lamp', description: 'Bright', priceCents: 1999 });
    assert.equal(created.status, 201);
    const id = created.body.product.id;

    assert.equal((await c.get(`/api/products/${id}`)).body.product.priceCents, 1999);
    assert.equal((await c.get('/api/products')).body.products.length, 1);
    assert.equal((await c.get('/api/products/9999')).status, 404);
  });
});

describe('cart -> checkout -> payment', () => {
  it('runs the full purchase flow', async () => {
    const c = srv.client();
    await c.post('/api/auth/login', { email: 'alice@example.com', password: 'supersecret1' });
    const { body: { product: lamp } } = await c.post('/api/products', { name: 'Desk', priceCents: 5000 });
    const { body: { products } } = await c.get('/api/products');
    const first = products.find((p) => p.name === 'Lamp');

    // empty cart can't be checked out
    assert.equal((await c.post('/api/checkout')).status, 400);

    // add, re-add (quantity accumulates), update, and remove
    await c.post('/api/cart/items', { productId: first.id });
    let cart = (await c.post('/api/cart/items', { productId: first.id, quantity: 2 })).body;
    assert.equal(cart.items[0].quantity, 3);
    cart = (await c.patch(`/api/cart/items/${first.id}`, { quantity: 2 })).body;
    assert.equal(cart.totalCents, 2 * 1999);
    assert.equal((await c.post('/api/cart/items', { productId: 9999 })).status, 404);

    await c.post('/api/cart/items', { productId: lamp.id });
    cart = (await c.delete(`/api/cart/items/${lamp.id}`)).body;
    assert.equal(cart.items.length, 1);

    // checkout creates a pending order and empties the cart
    const co = await c.post('/api/checkout');
    assert.equal(co.status, 201);
    assert.equal(co.body.order.status, 'pending');
    assert.equal(co.body.order.totalCents, 3998);
    assert.equal(co.body.order.items[0].name, 'Lamp');
    assert.equal((await c.get('/api/cart')).body.items.length, 0);

    // pay (mock) marks it paid, and can't be paid twice
    const orderId = co.body.order.id;
    const pay = await c.post('/api/payments', { orderId });
    assert.equal(pay.status, 201);
    assert.equal(pay.body.payment.amountCents, 3998);
    assert.match(pay.body.payment.reference, /^mock_/);
    assert.equal((await c.get(`/api/checkout/orders/${orderId}`)).body.order.status, 'paid');
    assert.equal((await c.post('/api/payments', { orderId })).status, 409);
    assert.equal((await c.get('/api/checkout/orders')).body.orders.length, 1);
  });

  it("does not let one user see or pay another user's order", async () => {
    const alice = srv.client();
    await alice.post('/api/auth/login', { email: 'alice@example.com', password: 'supersecret1' });
    const bob = srv.client();
    await bob.post('/api/auth/register', { email: 'bob@example.com', name: 'Bob', password: 'bobspassword' });

    assert.equal((await bob.get('/api/checkout/orders/1')).status, 404);
    assert.equal((await bob.post('/api/payments', { orderId: 1 })).status, 404);
    assert.equal((await bob.get('/api/checkout/orders')).body.orders.length, 0);
  });
});
