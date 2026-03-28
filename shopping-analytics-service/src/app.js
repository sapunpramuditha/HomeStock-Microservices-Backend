const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const shoppingListRoutes = require("./routes/shoppingListRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const setupSwagger = require("./docs/swagger");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Shopping analytics service is healthy",
    data: {
      service: "shopping-analytics-service"
    }
  });
});

app.use("/shopping-list", shoppingListRoutes);
app.use("/analytics", analyticsRoutes);

setupSwagger(app);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
