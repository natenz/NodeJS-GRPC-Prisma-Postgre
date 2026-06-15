const prisma = require("../config/database");

class ProductService {
  async create(data) {
    const product = await prisma.product.create({
      data: {
        name: data.name,
        price: data.price,
        stock: data.stock,
        userId: data.user_id,
      },
    });
    return product;
  }

  async findById(id) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: { user: true },
    });
    return product;
  }

  async findAll() {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: { user: true },
    });
    return products;
  }

  async update(id, data) {
    const product = await prisma.product.update({
      where: { id },
      data: {
        name: data.name,
        price: data.price,
        stock: data.stock,
        userId: data.user_id,
      },
    });
    return product;
  }

  async delete(id) {
    await prisma.product.delete({
      where: { id },
    });
    return true;
  }

  async exists(id) {
    const product = await prisma.product.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!product;
  }
}

module.exports = new ProductService();
