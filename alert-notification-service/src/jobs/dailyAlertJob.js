const cron = require("node-cron");
const NotificationPreference = require("../models/NotificationPreference");
const { generateAlertsForHousehold } = require("../services/alertService");

let scheduledTask = null;

const getConfiguredHouseholdIds = () => {
  const rawValue = process.env.CRON_HOUSEHOLD_IDS || "";
  return rawValue
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const runDailyScan = async () => {
  const preferences = await NotificationPreference.find().select("householdId");
  const uniqueHouseholdIds = [
    ...new Set([
      ...preferences.map((item) => item.householdId),
      ...getConfiguredHouseholdIds()
    ])
  ];

  for (const householdId of uniqueHouseholdIds) {
    try {
      await generateAlertsForHousehold(householdId);
    } catch (error) {
      console.error(`Daily alert scan failed for household ${householdId}`, error.message);
    }
  }
};

const startDailyAlertJob = () => {
  const cronSchedule = process.env.CRON_SCHEDULE || "0 8 * * *";
  const enabled = process.env.ENABLE_CRON !== "false";

  if (!enabled) {
    console.log("Daily alert cron job is disabled");
    return;
  }

  scheduledTask = cron.schedule(cronSchedule, async () => {
    console.log("Starting daily alert scan");
    await runDailyScan();
  });

  console.log(`Daily alert cron job scheduled with expression ${cronSchedule}`);
};

module.exports = {
  startDailyAlertJob,
  runDailyScan,
  getScheduledTask: () => scheduledTask
};
