const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const alertRoutes = require("./routes/alertRoutes");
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
    message: "Alert notification service is healthy",
    data: {
      service: "alert-notification-service"
    }
  });
});

app.use("/alerts", alertRoutes);

setupSwagger(app);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
