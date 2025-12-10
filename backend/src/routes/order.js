// src/routes/orders.js
const express = require('express');
const { prisma } = require('../prisma');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// GET /api/orders (order history)
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(orders);
  } catch (err) {
    console.error('List orders error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/orders/checkout
// Body: { cartItemIds?: [id,...] } (for partial checkout)
router.post('/checkout', async (req, res) => {
  try {
    const userId = req.user.id;
    const { cartItemIds } = req.body;

    const cartFilter =
      cartItemIds && Array.isArray(cartItemIds) && cartItemIds.length
        ? { id: { in: cartItemIds.map(Number) } }
        : {};

    const cartItems = await prisma.cartItem.findMany({
      where: {
        userId,
        ...cartFilter,
      },
      include: { product: true },
    });

    if (!cartItems.length) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const total = cartItems.reduce(
      (sum, ci) => sum + ci.product.price * ci.quantity,
      0
    );

    const order = await prisma.$transaction(async (tx) => {
      const orderCreated = await tx.order.create({
        data: {
          userId,
          total,
          items: {
            create: cartItems.map((ci) => ({
              productId: ci.productId,
              quantity: ci.quantity,
              price: ci.product.price,
            })),
          },
        },
        include: {
          items: {
            include: { product: true },
          },
        },
      });

      await tx.cartItem.deleteMany({
        where: {
          userId,
          ...cartFilter,
        },
      });

      return orderCreated;
    });

    // dummy checkout: we just return order
    return res.status(201).json(order);
  } catch (err) {
    console.error('Checkout error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
