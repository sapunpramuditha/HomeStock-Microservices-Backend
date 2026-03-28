require("dotenv").config();

const app = require("./src/app");
const connectDatabase = require("./src/config/db");
const { startDailyAlertJob } = require("./src/jobs/dailyAlertJob");

const port = process.env.PORT || 5003;

const bootstrap = async () => {
  await connectDatabase();
  startDailyAlertJob();

  app.listen(port, () => {
    console.log(`Alert notification service running on port ${port}`);
  });
};

bootstrap().catch((error) => {
  console.error("Failed to start alert notification service", error);
  process.exit(1);
});
