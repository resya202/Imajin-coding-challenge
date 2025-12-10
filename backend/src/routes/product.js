// backend/src/routes/product.js
const express = require('express');
const { prisma } = require('../prisma');

const router = express.Router();

// GET /api/products
// Supports: search, minPrice, maxPrice, sort=newest|oldest
router.get('/', async (req, res, next) => {
  try {
    const { search, minPrice, maxPrice, sort } = req.query;

    const where = {};

    if (search) {
        where.OR = [
          { name: { contains: search } },
          { description: { contains: search } },
        ];
      }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }

    const orderBy =
      sort === 'oldest'
        ? { createdAt: 'asc' }
        : { createdAt: 'desc' }; // default newest

    const products = await prisma.product.findMany({
      where,
      orderBy,
      include: { category: true },
    });

    res.json(products);
  } catch (err) {
    next(err);
  }
});

// OPTIONAL: GET single product by id
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (err) {
    next(err);
  }
});

// POST /api/products/seed
// Simple dummy seed – call once
router.post('/seed', async (req, res) => {
  try {
    // Create or get Electronics category
    const electronics = await prisma.category.upsert({
      where: { slug: 'electronics' },
      update: {},
      create: { name: 'Electronics', slug: 'electronics' },
    });

    const fashion = await prisma.category.upsert({
      where: { slug: 'fashion' },
      update: {},
      create: { name: 'Fashion', slug: 'fashion' },
    });

    // Create sample products
    await prisma.product.createMany({
      data: [
        {
          name: 'Phone A',
          description: 'A nice phone',
          price: 2000000,
          categoryId: electronics.id,
        },
        {
          name: 'Laptop B',
          description: 'A fast laptop',
          price: 8000000,
          categoryId: electronics.id,
        },
        {
          name: 'T-Shirt',
          description: 'Comfy shirt',
          price: 150000,
          categoryId: fashion.id,
        },
        {
          name: 'Sneakers',
          description: 'Cool sneakers',
          price: 750000,
          categoryId: fashion.id,
        },
      ],
    });

    res.json({ message: 'Seed completed' });
  } catch (err) {
    console.error('Seed error', err);
    res.status(500).json({ message: 'Seed failed' });
  }
});

module.exports = router;
