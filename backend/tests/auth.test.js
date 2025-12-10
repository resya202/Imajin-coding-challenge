// tests/auth.test.js
const request = require('supertest');
const bcrypt = require('bcryptjs');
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

describe('Auth routes', () => {
  test('register hashes password and creates user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'secret123',
      });

    expect([200, 201]).toContain(res.statusCode);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('email', 'test@example.com');

    const dbUser = await prisma.user.findUnique({
      where: { email: 'test@example.com' },
    });

    expect(dbUser).not.toBeNull();
    expect(dbUser.password).not.toBe('secret123');
    const ok = await bcrypt.compare('secret123', dbUser.password);
    expect(ok).toBe(true);
  });

  test('login returns JWT token with correct credentials', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'login@example.com',
      password: 'secret123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'secret123',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('user');
  });

  test('login fails with wrong password', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'wrong@example.com',
      password: 'secret123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'wrong@example.com',
      password: 'wrongpass',
    });

    expect(res.statusCode).toBe(401);
  });

  test('register returns error when email already exists', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Dup User',
      email: 'dup@example.com',
      password: 'secret123',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Dup User Again',
      email: 'dup@example.com',
      password: 'secret123',
    });

    // could be 400 / 409 depending on implementation
    expect([400, 409]).toContain(res.statusCode);
  });

  test('login returns error for non-existent user', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'idontexist@example.com',
      password: 'whatever',
    });

    expect([400, 401, 404]).toContain(res.statusCode);
  });
});
