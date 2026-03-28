require("dotenv").config();

const app = require("./src/app");
const connectDatabase = require("./src/config/db");

const port = process.env.PORT || 5004;

const bootstrap = async () => {
  await connectDatabase();

  app.listen(port, () => {
    console.log(`Shopping analytics service running on port ${port}`);
  });
};

bootstrap().catch((error) => {
  console.error("Failed to start shopping analytics service", error);
  process.exit(1);
});
