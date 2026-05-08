const express = require("express");
const cors = require("cors");

// routes
const inventoryRoutes = require("./routes/inventoryRoutes");

// swagger
const { swaggerUi, swaggerSpec } = require("./docs/swagger");

// middleware
const loggerMiddleware = require("./middleware/loggerMiddleware");
const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

// built-in middleware
app.use(cors());
app.use(express.json());

// custom middleware
app.use(loggerMiddleware);

// swagger route (IMPORTANT for assignment)
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// main routes
app.use("/inventory", inventoryRoutes);

// test route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Inventory Service is running"
  });
});

// not found middleware
app.use(notFoundMiddleware);

// error middleware
app.use(errorMiddleware);

module.exports = app;