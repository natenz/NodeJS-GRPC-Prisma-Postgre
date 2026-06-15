const userService = require("../services/user.service");
const {
  createUserSchema,
  updateUserSchema,
  getUserSchema,
  validate,
} = require("../validations/user.validation");

const formatUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  created_at: user.createdAt.toISOString(),
  updated_at: user.updatedAt.toISOString(),
});

const formatUserWithProducts = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  products: user.products.map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    stock: p.stock,
  })),
  created_at: user.createdAt.toISOString(),
  updated_at: user.updatedAt.toISOString(),
});

const createUser = async (call, callback) => {
  try {
    const data = validate(createUserSchema, call.request);

    // Check if email already exists
    const emailExists = await userService.emailExists(data.email);
    if (emailExists) {
      return callback(null, {
        success: false,
        message: "Email already exists",
        data: null,
      });
    }

    const user = await userService.create(data);

    callback(null, {
      success: true,
      message: "User created successfully",
      data: formatUser(user),
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const getUser = async (call, callback) => {
  try {
    const { id } = validate(getUserSchema, call.request);
    const user = await userService.findById(id);

    if (!user) {
      return callback(null, {
        success: false,
        message: "User not found",
        data: null,
      });
    }

    callback(null, {
      success: true,
      message: "User retrieved successfully",
      data: formatUser(user),
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const getAllUsers = async (call, callback) => {
  try {
    const users = await userService.findAll();

    callback(null, {
      success: true,
      message: "Users retrieved successfully",
      data: users.map(formatUser),
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.message,
      data: [],
    });
  }
};

const updateUser = async (call, callback) => {
  try {
    const data = validate(updateUserSchema, call.request);

    const exists = await userService.exists(data.id);
    if (!exists) {
      return callback(null, {
        success: false,
        message: "User not found",
        data: null,
      });
    }

    // Check if email already exists (excluding current user)
    const emailExists = await userService.emailExists(data.email, data.id);
    if (emailExists) {
      return callback(null, {
        success: false,
        message: "Email already exists",
        data: null,
      });
    }

    const user = await userService.update(data.id, data);

    callback(null, {
      success: true,
      message: "User updated successfully",
      data: formatUser(user),
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const deleteUser = async (call, callback) => {
  try {
    const { id } = validate(getUserSchema, call.request);

    const exists = await userService.exists(id);
    if (!exists) {
      return callback(null, {
        success: false,
        message: "User not found",
      });
    }

    await userService.delete(id);

    callback(null, {
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.message,
    });
  }
};

const getUserWithProducts = async (call, callback) => {
  try {
    const { id } = validate(getUserSchema, call.request);
    const user = await userService.findByIdWithProducts(id);

    if (!user) {
      return callback(null, {
        success: false,
        message: "User not found",
        data: null,
      });
    }

    callback(null, {
      success: true,
      message: "User with products retrieved successfully",
      data: formatUserWithProducts(user),
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.message,
      data: null,
    });
  }
};

module.exports = {
  createUser,
  getUser,
  getAllUsers,
  updateUser,
  deleteUser,
  getUserWithProducts,
};
