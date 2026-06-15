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

// Load auth proto
const authProtoPath = path.join(__dirname, "../proto/auth.proto");
const authPackageDef = protoLoader.loadSync(authProtoPath, protoOptions);
const authProto = grpc.loadPackageDefinition(authPackageDef).auth;

// Create client
const authClient = new authProto.AuthService(
  `localhost:${PORT}`,
  grpc.credentials.createInsecure()
);

const promisify = (fn) => {
  return (request, metadata = new grpc.Metadata()) => {
    return new Promise((resolve, reject) => {
      fn.bind(authClient)(request, metadata, (error, response) => {
        if (error) reject(error);
        else resolve(response);
      });
    });
  };
};

const register = promisify(authClient.Register);
const login = promisify(authClient.Login);
const getProfile = promisify(authClient.GetProfile);
const refreshToken = promisify(authClient.RefreshToken);

async function main() {
  console.log("=== Auth Service Test ===\n");

  try {
    // 1. Register
    console.log("1. Register new user...");
    const registerResult = await register({
      username: "johndoe",
      email: "john@example.com",
      password: "password123",
    });
    console.log("Register:", JSON.stringify(registerResult, null, 2));

    if (!registerResult.success) {
      console.log("Register failed, trying login...");
    }

    // 2. Login
    console.log("\n2. Login...");
    const loginResult = await login({
      email: "john@example.com",
      password: "password123",
    });
    console.log("Login:", JSON.stringify(loginResult, null, 2));

    if (!loginResult.success) {
      console.log("Login failed");
      return;
    }

    const accessToken = loginResult.access_token;
    const refreshTokenValue = loginResult.refresh_token;

    // 3. Get Profile (dengan token di metadata)
    console.log("\n3. Get Profile (with token)...");
    const metadata = new grpc.Metadata();
    metadata.set("authorization", `Bearer ${accessToken}`);
    const profileResult = await getProfile({}, metadata);
    console.log("Profile:", JSON.stringify(profileResult, null, 2));

    // 4. Get Profile tanpa token (harus error)
    console.log("\n4. Get Profile (without token - should fail)...");
    const profileNoToken = await getProfile({});
    console.log("Profile (no token):", JSON.stringify(profileNoToken, null, 2));

    // 5. Refresh Token
    console.log("\n5. Refresh Token...");
    const refreshResult = await refreshToken({
      refresh_token: refreshTokenValue,
    });
    console.log("Refresh:", JSON.stringify(refreshResult, null, 2));

  } catch (error) {
    console.error("Error:", error.message);
  }
}

main();
