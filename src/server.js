const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");

const productController = require("./controllers/product.controller");
const userController = require("./controllers/user.controller");
const authController = require("./controllers/auth.controller");

const PORT = process.env.GRPC_PORT || 50051;

// Proto loader options
const protoOptions = {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
};

// Load proto files
const productProtoPath = path.join(__dirname, "../proto/product.proto");
const userProtoPath = path.join(__dirname, "../proto/user.proto");
const authProtoPath = path.join(__dirname, "../proto/auth.proto");

const productPackageDef = protoLoader.loadSync(productProtoPath, protoOptions);
const userPackageDef = protoLoader.loadSync(userProtoPath, protoOptions);
const authPackageDef = protoLoader.loadSync(authProtoPath, protoOptions);

const productProto = grpc.loadPackageDefinition(productPackageDef).product;
const userProto = grpc.loadPackageDefinition(userPackageDef).user;
const authProto = grpc.loadPackageDefinition(authPackageDef).auth;

// Create server
const server = new grpc.Server();

// Register ProductService
server.addService(productProto.ProductService.service, {
  CreateProduct: productController.createProduct,
  GetProduct: productController.getProduct,
  GetAllProducts: productController.getAllProducts,
  UpdateProduct: productController.updateProduct,
  DeleteProduct: productController.deleteProduct,
});

// Register UserService
server.addService(userProto.UserService.service, {
  CreateUser: userController.createUser,
  GetUser: userController.getUser,
  GetAllUsers: userController.getAllUsers,
  UpdateUser: userController.updateUser,
  DeleteUser: userController.deleteUser,
  GetUserWithProducts: userController.getUserWithProducts,
});

// Register AuthService
server.addService(authProto.AuthService.service, {
  Register: authController.register,
  Login: authController.login,
  GetProfile: authController.getProfile,
  RefreshToken: authController.refreshToken,
});

// Start server
server.bindAsync(
  `0.0.0.0:${PORT}`,
  grpc.ServerCredentials.createInsecure(),
  (error, port) => {
    if (error) {
      console.error("Failed to start server:", error);
      return;
    }
    console.log(`gRPC Server running on port ${port}`);
    console.log("\nServices:");
    console.log("  - ProductService");
    console.log("    - CreateProduct");
    console.log("    - GetProduct");
    console.log("    - GetAllProducts");
    console.log("    - UpdateProduct");
    console.log("    - DeleteProduct");
    console.log("  - UserService");
    console.log("    - CreateUser");
    console.log("    - GetUser");
    console.log("    - GetAllUsers");
    console.log("    - UpdateUser");
    console.log("    - DeleteUser");
    console.log("    - GetUserWithProducts");
    console.log("  - AuthService");
    console.log("    - Register");
    console.log("    - Login");
    console.log("    - GetProfile");
    console.log("    - RefreshToken");
  }
);
