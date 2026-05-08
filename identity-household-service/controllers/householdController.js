const Household = require("../models/Household");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const generateInviteCode = require("../utils/inviteCodeGenerator");

const createHousehold = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Household name is required" });
    }

    const user = await User.findById(req.user._id);

    if (user.householdId) {
      return res.status(400).json({ message: "User already belongs to a household" });
    }

    const household = await Household.create({
      name,
      createdBy: req.user._id,
      members: [req.user._id],
      inviteCode: generateInviteCode()
    });

    user.householdId = household._id;
    user.role = "Admin";
    await user.save();

    await AuditLog.create({
      action: "CREATE_HOUSEHOLD",
      performedBy: req.user._id,
      householdId: household._id,
      targetUserId: req.user._id,
      details: `Household '${name}' created`
    });

    res.status(201).json({
      message: "Household created successfully",
      household
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const inviteMember = async (req, res) => {
  try {
    const household = await Household.findById(req.params.id);

    if (!household) {
      return res.status(404).json({ message: "Household not found" });
    }

    if (household.createdBy.toString() !== req.user._id.toString() && req.user.role !== "Admin") {
      return res.status(403).json({ message: "Only Admin can invite members" });
    }

    if (!household.inviteCode) {
      household.inviteCode = generateInviteCode();
      await household.save();
    }

    await AuditLog.create({
      action: "INVITE_MEMBER",
      performedBy: req.user._id,
      householdId: household._id,
      details: `Invite code generated: ${household.inviteCode}`
    });

    res.status(200).json({
      message: "Invite code generated successfully",
      inviteCode: household.inviteCode
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const joinHouseholdByInviteCode = async (req, res) => {
  try {
    const { inviteCode } = req.params;

    const user = await User.findById(req.user._id);

    if (user.householdId) {
      return res.status(400).json({ message: "User already belongs to a household" });
    }

    const household = await Household.findOne({ inviteCode });

    if (!household) {
      return res.status(404).json({ message: "Invalid invite code" });
    }

    household.members.push(user._id);
    await household.save();

    user.householdId = household._id;
    user.role = "Member";
    await user.save();

    await AuditLog.create({
      action: "JOIN_HOUSEHOLD",
      performedBy: req.user._id,
      householdId: household._id,
      targetUserId: req.user._id,
      details: `User joined household using invite code`
    });

    res.status(200).json({
      message: "Joined household successfully",
      household
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getHousehold = async (req, res) => {
  try {
    const household = await Household.findById(req.params.id)
      .populate("createdBy", "name email role")
      .populate("members", "name email role");

    if (!household) {
      return res.status(404).json({ message: "Household not found" });
    }

    res.status(200).json(household);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const removeMember = async (req, res) => {
  try {
    const { id, memberId } = req.params;

    const household = await Household.findById(id);

    if (!household) {
      return res.status(404).json({ message: "Household not found" });
    }

    if (req.user.role !== "Admin") {
      return res.status(403).json({ message: "Only Admin can remove members" });
    }

    if (!household.members.some((member) => member.toString() === memberId)) {
      return res.status(400).json({ message: "Member not in household" });
    }

    household.members = household.members.filter(
      (member) => member.toString() !== memberId
    );
    await household.save();

    const member = await User.findById(memberId);
    if (member) {
      member.householdId = null;
      member.role = "Member";
      await member.save();
    }

    await AuditLog.create({
      action: "REMOVE_MEMBER",
      performedBy: req.user._id,
      householdId: household._id,
      targetUserId: memberId,
      details: `Member removed from household`
    });

    res.status(200).json({ message: "Member removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateMemberRole = async (req, res) => {
  try {
    const { id, memberId } = req.params;
    const { role } = req.body;

    if (!["Admin", "Member"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const household = await Household.findById(id);
    if (!household) {
      return res.status(404).json({ message: "Household not found" });
    }

    if (req.user.role !== "Admin") {
      return res.status(403).json({ message: "Only Admin can update roles" });
    }

    const member = await User.findById(memberId);
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    member.role = role;
    await member.save();

    await AuditLog.create({
      action: "UPDATE_MEMBER_ROLE",
      performedBy: req.user._id,
      householdId: household._id,
      targetUserId: memberId,
      details: `Role updated to ${role}`
    });

    res.status(200).json({ message: "Member role updated successfully", member });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAuditLogs = async (req, res) => {
  try {
    const household = await Household.findById(req.params.id);

    if (!household) {
      return res.status(404).json({ message: "Household not found" });
    }

    const logs = await AuditLog.find({ householdId: req.params.id })
      .populate("performedBy", "name email")
      .populate("targetUserId", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createHousehold,
  inviteMember,
  joinHouseholdByInviteCode,
  getHousehold,
  removeMember,
  updateMemberRole,
  getAuditLogs
};