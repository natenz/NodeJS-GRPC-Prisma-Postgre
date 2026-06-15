const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");

const PORT = process.env.GRPC_PORT || 50051;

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

const productPackageDef = protoLoader.loadSync(productProtoPath, protoOptions);
const userPackageDef = protoLoader.loadSync(userProtoPath, protoOptions);

const productProto = grpc.loadPackageDefinition(productPackageDef).product;
const userProto = grpc.loadPackageDefinition(userPackageDef).user;

// Create clients
const productClient = new productProto.ProductService(
  `localhost:${PORT}`,
  grpc.credentials.createInsecure()
);

const userClient = new userProto.UserService(
  `localhost:${PORT}`,
  grpc.credentials.createInsecure()
);

const promisify = (client, fn) => {
  return (...args) => {
    return new Promise((resolve, reject) => {
      fn.bind(client)(...args, (error, response) => {
        if (error) reject(error);
        else resolve(response);
      });
    });
  };
};

// User methods
const createUser = promisify(userClient, userClient.CreateUser);
const getUser = promisify(userClient, userClient.GetUser);
const getAllUsers = promisify(userClient, userClient.GetAllUsers);
const getUserWithProducts = promisify(userClient, userClient.GetUserWithProducts);

// Product methods
const createProduct = promisify(productClient, productClient.CreateProduct);
const getProduct = promisify(productClient, productClient.GetProduct);
const getAllProducts = promisify(productClient, productClient.GetAllProducts);

async function main() {
  console.log("=== gRPC Client Test ===\n");

  try {
    // 1. Create User
    console.log("1. Creating user...");
    const userCreated = await createUser({
      name: "John Doe",
      email: "john@example.com",
    });
    console.log("User Created:", JSON.stringify(userCreated, null, 2));

    if (!userCreated.success) {
      console.log("Failed to create user");
      return;
    }

    const userId = userCreated.data.id;

    // 2. Create Products for User
    console.log("\n2. Creating products for user...");
    const product1 = await createProduct({
      name: "Laptop Gaming",
      price: 15000000,
      stock: 10,
      user_id: userId,
    });
    console.log("Product 1:", JSON.stringify(product1, null, 2));

    const product2 = await createProduct({
      name: "Mouse Wireless",
      price: 500000,
      stock: 50,
      user_id: userId,
    });
    console.log("Product 2:", JSON.stringify(product2, null, 2));

    // 3. Get All Users
    console.log("\n3. Getting all users...");
    const allUsers = await getAllUsers({});
    console.log("All Users:", JSON.stringify(allUsers, null, 2));

    // 4. Get All Products
    console.log("\n4. Getting all products...");
    const allProducts = await getAllProducts({});
    console.log("All Products:", JSON.stringify(allProducts, null, 2));

    // 5. Get User with Products (relasi!)
    console.log("\n5. Getting user WITH products (relasi)...");
    const userWithProducts = await getUserWithProducts({ id: userId });
    console.log("User with Products:", JSON.stringify(userWithProducts, null, 2));

  } catch (error) {
    console.error("Error:", error.message);
  }
}

main();
