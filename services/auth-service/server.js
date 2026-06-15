const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Joi = require("joi");

const prisma = new PrismaClient();
const PORT = process.env.GRPC_PORT || 50051;
const JWT_SECRET = process.env.JWT_SECRET || "default-secret";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "default-refresh";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "15m";
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "7d";

// Load proto
const PROTO_PATH = path.join(__dirname, "../../shared/proto/auth.proto");
const packageDef = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const authProto = grpc.loadPackageDefinition(packageDef).auth;

// Validation schemas
const registerSchema = Joi.object({
  username: Joi.string().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// Helper functions
const validate = (schema, data) => {
  const { error, value } = schema.validate(data, { abortEarly: false });
  if (error) {
    throw new Error(error.details.map((d) => d.message).join(", "));
  }
  return value;
};

const generateTokens = (user) => {
  const payload = { id: user.id, email: user.email, role: user.role };
  return {
    accessToken: jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN }),
    refreshToken: jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN }),
  };
};

const formatUser = (user) => ({
  id: user.id,
  username: user.username,
  email: user.email,
  role: user.role,
});

// gRPC Handlers
const register = async (call, callback) => {
  try {
    const data = validate(registerSchema, call.request);

    // Check existing
    const existing = await prisma.sysUser.findFirst({
      where: { OR: [{ email: data.email }, { username: data.username }] },
    });
    if (existing) {
      return callback(null, {
        success: false,
        message: existing.email === data.email ? "Email already exists" : "Username already exists",
      });
    }

    // Create user
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await prisma.sysUser.create({
      data: { username: data.username, email: data.email, password: hashedPassword },
    });

    const tokens = generateTokens(user);
    callback(null, {
      success: true,
      message: "Registration successful",
      user: formatUser(user),
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });
  } catch (error) {
    callback(null, { success: false, message: error.message });
  }
};

const login = async (call, callback) => {
  try {
    const data = validate(loginSchema, call.request);

    const user = await prisma.sysUser.findUnique({ where: { email: data.email } });
    if (!user || !(await bcrypt.compare(data.password, user.password))) {
      return callback(null, { success: false, message: "Invalid email or password" });
    }

    const tokens = generateTokens(user);
    callback(null, {
      success: true,
      message: "Login successful",
      user: formatUser(user),
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });
  } catch (error) {
    callback(null, { success: false, message: error.message });
  }
};

// VerifyToken - dipanggil oleh service lain untuk validasi token
const verifyToken = async (call, callback) => {
  try {
    const { token } = call.request;
    if (!token) {
      return callback(null, { valid: false, message: "No token provided" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await prisma.sysUser.findUnique({ where: { id: decoded.id } });

    if (!user) {
      return callback(null, { valid: false, message: "User not found" });
    }

    callback(null, {
      valid: true,
      message: "Token is valid",
      user: formatUser(user),
    });
  } catch (error) {
    callback(null, {
      valid: false,
      message: error.name === "JsonWebTokenError" ? "Invalid token" : error.message,
    });
  }
};

// Start server
const server = new grpc.Server();
server.addService(authProto.AuthService.service, {
  Register: register,
  Login: login,
  VerifyToken: verifyToken,
});

server.bindAsync(`0.0.0.0:${PORT}`, grpc.ServerCredentials.createInsecure(), (err, port) => {
  if (err) {
    console.error("Failed to start Auth Service:", err);
    return;
  }
  console.log(`Auth Service running on port ${port}`);
  console.log("Methods: Register, Login, VerifyToken");
});
