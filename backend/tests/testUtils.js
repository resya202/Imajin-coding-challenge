// tests/testUtils.js
const { prisma } = require('../src/prisma');

async function resetDb() {
  // urutan penting: hapus anak dulu baru parent (karena FK)
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
}

module.exports = {
  prisma,
  resetDb,
};
