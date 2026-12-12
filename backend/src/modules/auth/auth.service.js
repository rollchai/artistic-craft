const bcrypt = require("bcrypt");
const User = require("../users/user.model");
const { generateJwtToken } = require("../../utils/jwt");
const {
  createRefreshSession,
  getRefreshSession,
  rotateRefreshSession,
  revokeRefreshSession,
} = require("./auth-session.service");
const registeUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const error = new Error("user with this email is already exsist");
    error.statusCode = 409;
    throw error;
  }
  const hashedpassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    password: hashedpassword,
  });
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    isEmailVerified: user.isEmailVerified,
  };
};
const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    const error = new Error("invalid email and password");
    error.statusCode = 401;

    throw error;
  }
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    const error = new Error("invalid email and password");
    error.statusCode = 401;
    throw error;
  }
  if (user.status !== "active") {
    const error = new Error("user status should be active");
    error.statusCode = 403;
    throw error;
  }
  user.lastLoginAt = new Date();
  await user.save();
  const accessToken = generateJwtToken(user);
  const refreshSession = await createRefreshSession(user._id);
  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      isEmailVerified: user.isEmailVerified,
    },
    accessToken,
    refreshToken: refreshSession.refreshToken,
    expiresIn: refreshSession.expiresIn,
  };
};
const refreshUser = async (refreshToken) => {
  if (!refreshToken) {
    const error = new Error("refresh token is required");
    error.statusCode = 401;
    throw error;
  }
  const rotatedSession = await rotateRefreshSession(refreshToken);
  if (!rotatedSession) {
    const error = new Error("invalid or expired refresh token");
    error.statusCode = 401;
    throw error;
  }

  // find user assosiated with the redis session
  const user = await User.findById(rotatedSession.userId);
  if (!user || user.status !== "active") {
    await revokeRefreshSession(rotatedSession.userId, rotatedSession.sessionId);
    const error = new Error("User account is not active");
    error.statusCode = 403;
    throw error;
  }
  const accessToken = generateJwtToken(user);
  return {
    accessToken,
    refreshToken: rotatedSession.refreshToken,
    expiresIn: rotatedSession.expiresIn,
  };
};

const logoutUser=async(refreshToken)=>{
  if(!refreshToken){
    return
  }

  const session=await getRefreshSession(refreshToken)
  if(session)
    await revokeRefreshSession(session.userId,session.sessionId)
}
module.exports = {
  registeUser,
  loginUser,
  refreshUser,
  logoutUser
};
