const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");
const { PrismaClient } = require("@prisma/client");
const Joi = require("joi");

const prisma = new PrismaClient();
const PORT = process.env.GRPC_PORT || 50052;
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || "localhost:50051";

// Load protos
const protoOptions = {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
};

const productProtoPath = path.join(__dirname, "../../shared/proto/product.proto");
const authProtoPath = path.join(__dirname, "../../shared/proto/auth.proto");

const productPackageDef = protoLoader.loadSync(productProtoPath, protoOptions);
const authPackageDef = protoLoader.loadSync(authProtoPath, protoOptions);

const productProto = grpc.loadPackageDefinition(productPackageDef).product;
const authProto = grpc.loadPackageDefinition(authPackageDef).auth;

// Auth Service Client - untuk verify token
const authClient = new authProto.AuthService(
  AUTH_SERVICE_URL,
  grpc.credentials.createInsecure()
);

// Helper: Verify token via Auth Service
const verifyTokenViaAuthService = (token) => {
  return new Promise((resolve, reject) => {
    authClient.VerifyToken({ token }, (error, response) => {
      if (error) reject(error);
      else resolve(response);
    });
  });
};

// Helper: Get user from metadata token
const getUserFromToken = async (call) => {
  const metadata = call.metadata.getMap();
  const authHeader = metadata.authorization || "";
  const token = authHeader.replace("Bearer ", "");

  if (!token) {
    return { valid: false, message: "No token provided" };
  }

  // Call Auth Service to verify
  const result = await verifyTokenViaAuthService(token);
  return result;
};

// Validation
const createProductSchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  price: Joi.number().positive().required(),
  stock: Joi.number().integer().min(0).required(),
});

const validate = (schema, data) => {
  const { error, value } = schema.validate(data, { abortEarly: false });
  if (error) {
    throw new Error(error.details.map((d) => d.message).join(", "));
  }
  return value;
};

const formatProduct = (product) => ({
  id: product.id,
  name: product.name,
  price: product.price,
  stock: product.stock,
  user_id: product.userId,
  created_at: product.createdAt.toISOString(),
});

// gRPC Handlers
const createProduct = async (call, callback) => {
  try {
    // Verify token dulu
    const authResult = await getUserFromToken(call);
    if (!authResult.valid) {
      return callback(null, { success: false, message: authResult.message });
    }

    const data = validate(createProductSchema, call.request);

    // user_id dari token, bukan dari request
    const product = await prisma.product.create({
      data: {
        name: data.name,
        price: data.price,
        stock: data.stock,
        userId: authResult.user.id, // dari token!
      },
    });

    callback(null, {
      success: true,
      message: "Product created successfully",
      data: formatProduct(product),
    });
  } catch (error) {
    callback(null, { success: false, message: error.message });
  }
};

const getProduct = async (call, callback) => {
  try {
    const { id } = call.request;
    const product = await prisma.product.findUnique({ where: { id } });

    if (!product) {
      return callback(null, { success: false, message: "Product not found" });
    }

    callback(null, {
      success: true,
      message: "Product retrieved",
      data: formatProduct(product),
    });
  } catch (error) {
    callback(null, { success: false, message: error.message });
  }
};

const getAllProducts = async (call, callback) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    });

    callback(null, {
      success: true,
      message: "Products retrieved",
      data: products.map(formatProduct),
    });
  } catch (error) {
    callback(null, { success: false, message: error.message });
  }
};

// GetMyProducts - butuh token, return products milik user yang login
const getMyProducts = async (call, callback) => {
  try {
    // Verify token
    const authResult = await getUserFromToken(call);
    if (!authResult.valid) {
      return callback(null, { success: false, message: authResult.message });
    }

    // Get products by user_id dari token
    const products = await prisma.product.findMany({
      where: { userId: authResult.user.id },
      orderBy: { createdAt: "desc" },
    });

    callback(null, {
      success: true,
      message: `Found ${products.length} products for user ${authResult.user.username}`,
      data: products.map(formatProduct),
    });
  } catch (error) {
    callback(null, { success: false, message: error.message });
  }
};

// Start server
const server = new grpc.Server();
server.addService(productProto.ProductService.service, {
  CreateProduct: createProduct,
  GetProduct: getProduct,
  GetAllProducts: getAllProducts,
  GetMyProducts: getMyProducts,
});

server.bindAsync(`0.0.0.0:${PORT}`, grpc.ServerCredentials.createInsecure(), (err, port) => {
  if (err) {
    console.error("Failed to start Product Service:", err);
    return;
  }
  console.log(`Product Service running on port ${port}`);
  console.log(`Connected to Auth Service at ${AUTH_SERVICE_URL}`);
  console.log("Methods: CreateProduct*, GetProduct, GetAllProducts, GetMyProducts*");
  console.log("(* = requires JWT token in metadata)");
});
