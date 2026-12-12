const { setRefreshCookie } = require("../../utils/auth-cookies.js");
const authService = require("./auth.service.js");
const {
  clearrefreshCookie,
} = require("../../utils/auth-cookies.js");
const register = async (req, res, next) => {
  try {
    const user = await authService.registeUser(req.body);
    return res.status(201).json({
      success: true,
      message: "user register successfully",
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken, expiresIn } =
      await authService.loginUser(req.body);

    // Store refresh token in an HTTP-only cookie.
    setRefreshCookie(res, refreshToken, expiresIn);

    return res.status(200).json({
      success: true,
      message: "User logged in successfully",
      data: {
        user,
        accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    const result = await authService.refreshUser(refreshToken);
    setRefreshCookie(res, result.refreshToken, result.expiresIn);
    return res.status(200).json({
      success: true,
      message: "token refresh successfully",
      data: {
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    await authService.logoutUser(refreshToken);
    clearrefreshCookie(res);
    return res.status(200).json({
      success: true,
      message: "User logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};
module.exports = {
  register,
  login,
  logout,
  refresh,
};
