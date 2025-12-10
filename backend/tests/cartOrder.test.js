// tests/cartOrder.test.js
const request = require('supertest');
const app = require('../src/app');
const { prisma, resetDb } = require('./testUtils');

beforeAll(async () => {
  await prisma.$connect();
});

beforeEach(async () => {
  await resetDb();
});

afterAll(async () => {
  await prisma.$disconnect();
});

async function registerAndLogin() {
  const email = 'user@example.com';
  const password = 'secret123';

  await request(app).post('/api/auth/register').send({
    name: 'Cart User',
    email,
    password,
  });

  const res = await request(app).post('/api/auth/login').send({
    email,
    password,
  });

  return res.body.token;
}

describe('Cart and Orders flow', () => {
  test('user can add to cart and checkout partial items', async () => {
    const token = await registerAndLogin();

    // seed products
    await request(app).post('/api/products/seed');

    const productsRes = await request(app).get('/api/products');
    const products = productsRes.body;
    expect(products.length).toBeGreaterThanOrEqual(2);

    const product1 = products[0];
    const product2 = products[1];

    // add 2 different products into cart
    await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: product1.id, quantity: 1 })
      .expect(201);

    await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: product2.id, quantity: 1 })
      .expect(201);

    const cartRes = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${token}`);

    expect(cartRes.statusCode).toBe(200);
    expect(cartRes.body.length).toBe(2);

    const firstCartItemId = cartRes.body[0].id;

    // partial checkout: hanya 1 item
    const checkoutRes = await request(app)
    .post('/api/orders/checkout')
    .set('Authorization', `Bearer ${token}`)
    .send({ cartItemIds: [firstCartItemId] });
  
    expect([200, 201]).toContain(checkoutRes.statusCode);
    // response is full order object
    expect(checkoutRes.body).toHaveProperty('id');
    expect(checkoutRes.body).toHaveProperty('total');
    expect(Array.isArray(checkoutRes.body.items)).toBe(true);
    expect(checkoutRes.body.items.length).toBe(1);

    // check cart now: harus tinggal 1 item
    const cartAfter = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${token}`);
    expect(cartAfter.body.length).toBe(1);

    // order history
    const ordersRes = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${token}`);

    expect(ordersRes.statusCode).toBe(200);
    expect(ordersRes.body.length).toBe(1);

    const order = ordersRes.body[0];
    expect(order.items.length).toBe(1);
  });

  test('checkout with empty cart returns error', async () => {
    const token = await registerAndLogin();

    // langsung checkout tanpa isi cart
    const res = await request(app)
      .post('/api/orders/checkout')
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect([400, 422]).toContain(res.statusCode);
  });

});
