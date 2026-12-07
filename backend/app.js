const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const env = require("./src/config/env");
const healthroute=require("./src/routes/health.route");
const errorhandler = require("./src/middleware/error.middleware");
const authRoutes=require("./src/modules/auth/auth.route")
// this is security middleware
const app = express();
// all frontend to communicate with backend
app.use(cors({
  origin: env.frontendUrl || true,
  credentials: true,
}));
// parse json request
app.use(express.json());
app.use(cookieParser());
// this is security middleware
app.use(helmet())
app.use("/api/v1/health",healthroute)
app.use("/api/v1/auth",authRoutes)
app.use(errorhandler);
module.exports = app;

