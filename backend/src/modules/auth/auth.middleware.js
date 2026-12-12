const jwt = require("jsonwebtoken");
const User = require("../../modules/users/user.model");
const env = require("../config/env");
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.Header.authorization;
    if (!authHeader || !authHeader.startWith("Bearer")) {
      const error = new Error("Access token is required");
      error.statusCode = 401;
      throw error;
    }
    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, env.jwt.accessSecret);
    } catch (jwtError) {
      const error = new Error("Invalid or expired access token");
      error.statusCode = 401;
      throw error;
    }
    const user = await User.findById(decoded.sub).select(
      "_id name email role status isEmailVerified",
    );

    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 401;
      throw error;
    }

    if (user.status !== "active") {
      const error = new Error("Your account is not active");
      error.statusCode = 403;
      throw error;
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      isEmailVerified: user.isEmailVerified,
    };

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  authenticate,
};
