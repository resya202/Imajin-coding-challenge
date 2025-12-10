// tests/product.test.js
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

describe('Product routes', () => {
  test('seed endpoint creates products', async () => {
    const seedRes = await request(app).post('/api/products/seed');
    expect(seedRes.statusCode).toBe(200);

    const res = await request(app).get('/api/products');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(4);
  });

  test('search filters products by name/description', async () => {
    await request(app).post('/api/products/seed');

    const res = await request(app)
      .get('/api/products')
      .query({ search: 'Phone' });

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
    // semua result harus mengandung kata "Phone" di name/description
    res.body.forEach((p) => {
      const text = `${p.name} ${p.description}`.toLowerCase();
      expect(text).toContain('phone');
    });
  });

  test('price range filter works', async () => {
    await request(app).post('/api/products/seed');
    // misal: ambil produk dengan price >= 5000000
    const res = await request(app)
      .get('/api/products')
      .query({ minPrice: 5000000 });

    expect(res.statusCode).toBe(200);
    res.body.forEach((p) => {
      expect(p.price).toBeGreaterThanOrEqual(5000000);
    });
  });

  test('get single product by id', async () => {
    await request(app).post('/api/products/seed');

    const listRes = await request(app).get('/api/products');
    expect(listRes.statusCode).toBe(200);
    const first = listRes.body[0];

    const res = await request(app).get(`/api/products/${first.id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('id', first.id);
    expect(res.body).toHaveProperty('name', first.name);
  });

  test('get product by id returns 404 for unknown id', async () => {
    const res = await request(app).get('/api/products/999999');
    expect([404, 400]).toContain(res.statusCode);
  });

});
