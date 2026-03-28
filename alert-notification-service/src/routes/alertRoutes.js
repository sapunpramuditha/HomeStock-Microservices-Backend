const express = require("express");
const {
  getAlerts,
  getSingleAlert,
  getHouseholdAlerts,
  generateAlerts,
  markAsRead,
  markAsUnread,
  getPreferences,
  patchPreferences,
  getHistory
} = require("../controllers/alertController");

const router = express.Router();

router.get("/", getAlerts);
router.get("/household/:householdId", getHouseholdAlerts);
router.post("/generate", generateAlerts);
router.get("/preferences/:householdId", getPreferences);
router.patch("/preferences/:householdId", patchPreferences);
router.get("/history/:householdId", getHistory);
router.patch("/:id/read", markAsRead);
router.patch("/:id/unread", markAsUnread);
router.get("/:id", getSingleAlert);

module.exports = router;
