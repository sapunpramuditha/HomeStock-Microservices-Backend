const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const { createProxyMiddleware } = require("http-proxy-middleware");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

const PORT = process.env.PORT || 5000;

const identityService = process.env.IDENTITY_SERVICE_URL || "http://localhost:5001";
const inventoryService = process.env.INVENTORY_SERVICE_URL || "http://localhost:5002";
const alertService = process.env.ALERT_SERVICE_URL || "http://localhost:5003";
const shoppingService = process.env.SHOPPING_SERVICE_URL || "http://localhost:5004";

const proxyConfig = (target, prefix) => ({
  target,
  changeOrigin: true,
  pathRewrite: (path) => path.replace(/^\/(identity|inventory|alerts|shopping)/, ""),
  logLevel: "warn",
  onProxyRes: (proxyRes) => {
    const location = proxyRes.headers.location;
    if (location && location.startsWith("/api-docs")) {
      proxyRes.headers.location = `${prefix}${location}`;
    }
  }
});

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "API Gateway is running",
    routes: {
      identity: "/identity",
      inventory: "/inventory",
      alerts: "/alerts",
      shopping: "/shopping"
    }
  });
});


app.use("/identity", createProxyMiddleware(proxyConfig(identityService, "/identity")));
app.use("/inventory", createProxyMiddleware(proxyConfig(inventoryService, "/inventory")));
app.use("/alerts", createProxyMiddleware(proxyConfig(alertService, "/alerts")));
app.use("/shopping", createProxyMiddleware(proxyConfig(shoppingService, "/shopping")));

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});
