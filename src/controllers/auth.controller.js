const authService = require("../services/auth.service");
const {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  validate,
} = require("../validations/auth.validation");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} = require("../config/jwt");

const formatUser = (user) => ({
  id: user.id,
  username: user.username,
  email: user.email,
  role: user.role,
  created_at: user.createdAt.toISOString(),
  updated_at: user.updatedAt.toISOString(),
});

const register = async (call, callback) => {
  try {
    const data = validate(registerSchema, call.request);

    // Check if email exists
    const emailExists = await authService.emailExists(data.email);
    if (emailExists) {
      return callback(null, {
        success: false,
        message: "Email already exists",
        user: null,
        access_token: "",
        refresh_token: "",
      });
    }

    // Check if username exists
    const usernameExists = await authService.usernameExists(data.username);
    if (usernameExists) {
      return callback(null, {
        success: false,
        message: "Username already exists",
        user: null,
        access_token: "",
        refresh_token: "",
      });
    }

    const user = await authService.register(data);

    // Generate tokens
    const tokenPayload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    callback(null, {
      success: true,
      message: "Registration successful",
      user: formatUser(user),
      access_token: accessToken,
      refresh_token: refreshToken,
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.message,
      user: null,
      access_token: "",
      refresh_token: "",
    });
  }
};

const login = async (call, callback) => {
  try {
    const data = validate(loginSchema, call.request);

    // Find user by email
    const user = await authService.findByEmail(data.email);
    if (!user) {
      return callback(null, {
        success: false,
        message: "Invalid email or password",
        user: null,
        access_token: "",
        refresh_token: "",
      });
    }

    // Compare password
    const isValidPassword = await authService.comparePassword(
      data.password,
      user.password
    );
    if (!isValidPassword) {
      return callback(null, {
        success: false,
        message: "Invalid email or password",
        user: null,
        access_token: "",
        refresh_token: "",
      });
    }

    // Generate tokens
    const tokenPayload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    callback(null, {
      success: true,
      message: "Login successful",
      user: formatUser(user),
      access_token: accessToken,
      refresh_token: refreshToken,
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.message,
      user: null,
      access_token: "",
      refresh_token: "",
    });
  }
};

const getProfile = async (call, callback) => {
  try {
    // Get token from metadata
    const metadata = call.metadata.getMap();
    const authHeader = metadata.authorization || "";
    const token = authHeader.replace("Bearer ", "");

    if (!token) {
      return callback(null, {
        success: false,
        message: "No token provided",
        user: null,
      });
    }

    // Verify token
    const decoded = verifyAccessToken(token);
    const user = await authService.findById(decoded.id);

    if (!user) {
      return callback(null, {
        success: false,
        message: "User not found",
        user: null,
      });
    }

    callback(null, {
      success: true,
      message: "Profile retrieved successfully",
      user: formatUser(user),
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.name === "JsonWebTokenError" ? "Invalid token" : error.message,
      user: null,
    });
  }
};

const refreshToken = async (call, callback) => {
  try {
    const data = validate(refreshTokenSchema, call.request);

    // Verify refresh token
    const decoded = verifyRefreshToken(data.refresh_token);
    const user = await authService.findById(decoded.id);

    if (!user) {
      return callback(null, {
        success: false,
        message: "User not found",
        user: null,
        access_token: "",
        refresh_token: "",
      });
    }

    // Generate new tokens
    const tokenPayload = { id: user.id, email: user.email, role: user.role };
    const newAccessToken = generateAccessToken(tokenPayload);
    const newRefreshToken = generateRefreshToken(tokenPayload);

    callback(null, {
      success: true,
      message: "Token refreshed successfully",
      user: formatUser(user),
      access_token: newAccessToken,
      refresh_token: newRefreshToken,
    });
  } catch (error) {
    callback(null, {
      success: false,
      message: error.name === "JsonWebTokenError" ? "Invalid refresh token" : error.message,
      user: null,
      access_token: "",
      refresh_token: "",
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  refreshToken,
};
