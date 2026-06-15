const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");

const protoOptions = {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
};

// Load protos
const authProto = grpc.loadPackageDefinition(
  protoLoader.loadSync(path.join(__dirname, "../shared/proto/auth.proto"), protoOptions)
).auth;

const productProto = grpc.loadPackageDefinition(
  protoLoader.loadSync(path.join(__dirname, "../shared/proto/product.proto"), protoOptions)
).product;

// Clients
const authClient = new authProto.AuthService(
  "localhost:50051",
  grpc.credentials.createInsecure()
);

const productClient = new productProto.ProductService(
  "localhost:50052",
  grpc.credentials.createInsecure()
);

const promisify = (client, fn) => {
  return (request, metadata = new grpc.Metadata()) => {
    return new Promise((resolve, reject) => {
      fn.bind(client)(request, metadata, (error, response) => {
        if (error) reject(error);
        else resolve(response);
      });
    });
  };
};

const register = promisify(authClient, authClient.Register);
const login = promisify(authClient, authClient.Login);
const createProduct = promisify(productClient, productClient.CreateProduct);
const getAllProducts = promisify(productClient, productClient.GetAllProducts);
const getMyProducts = promisify(productClient, productClient.GetMyProducts);

async function main() {
  console.log("=== Microservice Test ===\n");

  try {
    // 1. Register di Auth Service
    console.log("1. [Auth Service] Register...");
    let authResult = await register({
      username: "natz",
      email: "natz@example.com",
      password: "password123",
    });
    console.log("Result:", authResult.message);

    // 2. Login di Auth Service
    console.log("\n2. [Auth Service] Login...");
    const loginResult = await login({
      email: "natz@example.com",
      password: "password123",
    });
    console.log("Login:", loginResult.message);

    if (!loginResult.success) {
      console.log("Login failed");
      return;
    }

    const token = loginResult.access_token;
    console.log("Token diterima:", token.substring(0, 50) + "...");

    // 3. CreateProduct di Product Service (pake token dari Auth Service)
    console.log("\n3. [Product Service] Create Product (with JWT token)...");
    const metadata = new grpc.Metadata();
    metadata.set("authorization", `Bearer ${token}`);

    const product1 = await createProduct(
      { name: "Laptop", price: 15000000, stock: 5 },
      metadata
    );
    console.log("Product 1:", JSON.stringify(product1, null, 2));

    const product2 = await createProduct(
      { name: "Mouse", price: 250000, stock: 20 },
      metadata
    );
    console.log("Product 2:", JSON.stringify(product2, null, 2));

    // 4. CreateProduct TANPA token (harus error)
    console.log("\n4. [Product Service] Create Product WITHOUT token...");
    const noAuthResult = await createProduct({
      name: "Keyboard",
      price: 500000,
      stock: 10,
    });
    console.log("Without token:", JSON.stringify(noAuthResult, null, 2));

    // 5. GetAllProducts (public, ga butuh token)
    console.log("\n5. [Product Service] Get All Products (public)...");
    const allProducts = await getAllProducts({});
    console.log("All Products:", JSON.stringify(allProducts, null, 2));

    // 6. GetMyProducts (butuh token, return milik user yg login)
    console.log("\n6. [Product Service] Get MY Products (with token)...");
    const myProducts = await getMyProducts({}, metadata);
    console.log("My Products:", JSON.stringify(myProducts, null, 2));

  } catch (error) {
    console.error("Error:", error.message);
  }
}

main();
