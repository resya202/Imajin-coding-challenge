// tests/securityCart.test.js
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
  const email = 'security@example.com';
  const password = 'secret123';

  await request(app).post('/api/auth/register').send({
    name: 'Sec User',
    email,
    password,
  });

  const res = await request(app).post('/api/auth/login').send({
    email,
    password,
  });

  return res.body.token;
}

describe('Auth middleware and cart extra routes', () => {
  test('denies access to cart without token', async () => {
    const res = await request(app).get('/api/cart');
    expect(res.statusCode).toBe(401);
  });

  test('denies access to orders without token', async () => {
    const res = await request(app).get('/api/orders');
    expect(res.statusCode).toBe(401);
  });

  test('user can delete cart item', async () => {
    const token = await registerAndLogin();

    // seed products
    await request(app).post('/api/products/seed');

    const productsRes = await request(app).get('/api/products');
    const product = productsRes.body[0];

    // add to cart
    const addRes = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: product.id, quantity: 2 });

    expect([200, 201]).toContain(addRes.statusCode);

    const cartRes = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${token}`);

    expect(cartRes.body.length).toBe(1);
    const cartItemId = cartRes.body[0].id;

    // delete the item
    const delRes = await request(app)
      .delete(`/api/cart/${cartItemId}`)
      .set('Authorization', `Bearer ${token}`);

    expect([200, 204]).toContain(delRes.statusCode);

    const cartAfter = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${token}`);

    expect(cartAfter.body.length).toBe(0);
  });

  test('add to cart with invalid body returns error', async () => {
    const token = await registerAndLogin();

    // missing productId
    const res = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${token}`)
      .send({ quantity: 1 });

    expect([400, 422]).toContain(res.statusCode);
  });

  test('update non existing cart item returns error', async () => {
    const token = await registerAndLogin();

    const res = await request(app)
      .patch('/api/cart/999999')
      .set('Authorization', `Bearer ${token}`)
      .send({ quantity: 5 });

    expect([400, 404]).toContain(res.statusCode);
  });

  test('delete non existing cart item returns error', async () => {
    const token = await registerAndLogin();

    const res = await request(app)
      .delete('/api/cart/999999')
      .set('Authorization', `Bearer ${token}`);

    expect([400, 404]).toContain(res.statusCode);
  });

});
