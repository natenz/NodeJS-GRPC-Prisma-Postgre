const productService = require("../services/product.service");
const {
  createProductSchema,
  updateProductSchema,
  getProductSchema,
  validate,
} = require("../validations/product.validation");

const formatProduct = (product) => ({
  id: product.id,
  name: product.name,
  price: product.price,
  stock: product.stock,
  user_id: product.userId,
  user: product.user
    ? {
        id: product.user.id,
        name: product.user.name,
        email: product.user.email,
      }
    : null,
  created_at: product.createdAt.toISOString(),
  updated_at: product.updatedAt.toISOString(),
});

const createProduct = async (call, callback) => {
  try {
    const data = validate(createProductSchema, call.request);
    const product = await productService.create(data);

    callback(null, {
      success: true,
      message: "Product created successfully",
      data: formatProduct(product),
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const getProduct = async (call, callback) => {
  try {
    const { id } = validate(getProductSchema, call.request);
    const product = await productService.findById(id);

    if (!product) {
      return callback(null, {
        success: false,
        message: "Product not found",
        data: null,
      });
    }

    callback(null, {
      success: true,
      message: "Product retrieved successfully",
      data: formatProduct(product),
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const getAllProducts = async (call, callback) => {
  try {
    const products = await productService.findAll();

    callback(null, {
      success: true,
      message: "Products retrieved successfully",
      data: products.map(formatProduct),
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.message,
      data: [],
    });
  }
};

const updateProduct = async (call, callback) => {
  try {
    const data = validate(updateProductSchema, call.request);

    const exists = await productService.exists(data.id);
    if (!exists) {
      return callback(null, {
        success: false,
        message: "Product not found",
        data: null,
      });
    }

    const product = await productService.update(data.id, data);

    callback(null, {
      success: true,
      message: "Product updated successfully",
      data: formatProduct(product),
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const deleteProduct = async (call, callback) => {
  try {
    const { id } = validate(getProductSchema, call.request);

    const exists = await productService.exists(id);
    if (!exists) {
      return callback(null, {
        success: false,
        message: "Product not found",
      });
    }

    await productService.delete(id);

    callback(null, {
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createProduct,
  getProduct,
  getAllProducts,
  updateProduct,
  deleteProduct,
};
