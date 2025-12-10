// src/routes/cart.js
const express = require('express');
const { prisma } = require('../prisma');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// All endpoints here require auth
router.use(authMiddleware);

// GET /api/cart
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;

    const items = await prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    });

    return res.json(items);
  } catch (err) {
    console.error('Get cart error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/cart
// Body: { productId, quantity? }
router.post('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, quantity } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'productId required' });
    }

    const qty = quantity && quantity > 0 ? Number(quantity) : 1;

    const existing = await prisma.cartItem.findFirst({
      where: { userId, productId },
    });

    let item;
    if (existing) {
      item = await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + qty },
      });
    } else {
      item = await prisma.cartItem.create({
        data: { userId, productId, quantity: qty },
      });
    }

    return res.status(201).json(item);
  } catch (err) {
    console.error('Add to cart error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE /api/cart/:id (remove single item)
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const id = Number(req.params.id);

    const item = await prisma.cartItem.findFirst({
      where: { id, userId },
    });

    if (!item) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    await prisma.cartItem.delete({ where: { id: item.id } });
    return res.status(204).send();
  } catch (err) {
    console.error('Remove cart item error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE /api/cart (clear all)
router.delete('/', async (req, res) => {
  try {
    const userId = req.user.id;
    await prisma.cartItem.deleteMany({ where: { userId } });
    return res.status(204).send();
  } catch (err) {
    console.error('Clear cart error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
