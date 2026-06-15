const prisma = require("../config/database");

class UserService {
  async create(data) {
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
      },
    });
    return user;
  }

  async findById(id) {
    const user = await prisma.user.findUnique({
      where: { id },
    });
    return user;
  }

  async findByIdWithProducts(id) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        products: true,
      },
    });
    return user;
  }

  async findAll() {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });
    return users;
  }

  async update(id, data) {
    const user = await prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email,
      },
    });
    return user;
  }

  async delete(id) {
    await prisma.user.delete({
      where: { id },
    });
    return true;
  }

  async exists(id) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!user;
  }

  async emailExists(email, excludeId = null) {
    const user = await prisma.user.findFirst({
      where: {
        email,
        ...(excludeId && { id: { not: excludeId } }),
      },
      select: { id: true },
    });
    return !!user;
  }
}

module.exports = new UserService();
