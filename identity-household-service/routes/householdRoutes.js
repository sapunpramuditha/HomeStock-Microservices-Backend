const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createHousehold,
  inviteMember,
  joinHouseholdByInviteCode,
  getHousehold,
  removeMember,
  updateMemberRole,
  getAuditLogs
} = require("../controllers/householdController");

router.post("/", protect, createHousehold);
router.post("/:id/invite", protect, inviteMember);
router.post("/join/:inviteCode", protect, joinHouseholdByInviteCode);
router.get("/:id", protect, getHousehold);
router.delete("/:id/members/:memberId", protect, removeMember);
router.patch("/:id/members/:memberId/role", protect, updateMemberRole);
router.get("/:id/audit-logs", protect, getAuditLogs);

module.exports = router;