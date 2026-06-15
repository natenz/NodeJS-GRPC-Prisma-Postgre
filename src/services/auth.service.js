const prisma = require("../config/database");
const bcrypt = require("bcryptjs");

class AuthService {
  async register(data) {
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await prisma.sysUser.create({
      data: {
        username: data.username,
        email: data.email,
        password: hashedPassword,
        role: "user",
      },
    });

    return user;
  }

  async findByEmail(email) {
    const user = await prisma.sysUser.findUnique({
      where: { email },
    });
    return user;
  }

  async findById(id) {
    const user = await prisma.sysUser.findUnique({
      where: { id },
    });
    return user;
  }

  async emailExists(email) {
    const user = await prisma.sysUser.findUnique({
      where: { email },
      select: { id: true },
    });
    return !!user;
  }

  async usernameExists(username) {
    const user = await prisma.sysUser.findUnique({
      where: { username },
      select: { id: true },
    });
    return !!user;
  }

  async comparePassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = new AuthService();
