const {
  generateAlertsForHousehold,
  getAllAlerts,
  getAlertById,
  getAlertsByHousehold,
  markAlertReadState,
  getAlertHistory
} = require("../services/alertService");
const {
  getOrCreatePreference,
  updatePreference
} = require("../services/notificationPreferenceService");
const { sendSuccess, createError } = require("../utils/apiResponse");

const getAlerts = async (req, res, next) => {
  try {
    const filters = {
      householdId: req.query.householdId,
      type: req.query.type,
      severity: req.query.severity
    };

    if (req.query.isRead === "true") {
      filters.isRead = true;
    } else if (req.query.isRead === "false") {
      filters.isRead = false;
    }

    const alerts = await getAllAlerts(filters);
    return sendSuccess(res, "Alerts retrieved successfully", alerts);
  } catch (error) {
    return next(error);
  }
};

const getSingleAlert = async (req, res, next) => {
  try {
    const alert = await getAlertById(req.params.id);
    return sendSuccess(res, "Alert retrieved successfully", alert);
  } catch (error) {
    return next(error);
  }
};

const getHouseholdAlerts = async (req, res, next) => {
  try {
    const filters = {
      type: req.query.type,
      severity: req.query.severity
    };

    if (req.query.isRead === "true") {
      filters.isRead = true;
    } else if (req.query.isRead === "false") {
      filters.isRead = false;
    }

    const alerts = await getAlertsByHousehold(req.params.householdId, filters);
    return sendSuccess(res, "Household alerts retrieved successfully", alerts);
  } catch (error) {
    return next(error);
  }
};

const generateAlerts = async (req, res, next) => {
  try {
    const householdId = req.body.householdId;
    if (!householdId) {
      throw createError("householdId is required", 400);
    }

    const result = await generateAlertsForHousehold(householdId);
    return sendSuccess(res, "Alerts generated successfully", result, 201);
  } catch (error) {
    return next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const alert = await markAlertReadState(req.params.id, true);
    return sendSuccess(res, "Alert marked as read", alert);
  } catch (error) {
    return next(error);
  }
};

const markAsUnread = async (req, res, next) => {
  try {
    const alert = await markAlertReadState(req.params.id, false);
    return sendSuccess(res, "Alert marked as unread", alert);
  } catch (error) {
    return next(error);
  }
};

const getPreferences = async (req, res, next) => {
  try {
    const preference = await getOrCreatePreference(req.params.householdId);
    return sendSuccess(res, "Notification preferences retrieved successfully", preference);
  } catch (error) {
    return next(error);
  }
};

const patchPreferences = async (req, res, next) => {
  try {
    const preference = await updatePreference(req.params.householdId, req.body);
    return sendSuccess(res, "Notification preferences updated successfully", preference);
  } catch (error) {
    return next(error);
  }
};

const getHistory = async (req, res, next) => {
  try {
    const history = await getAlertHistory(req.params.householdId);
    return sendSuccess(res, "Alert history retrieved successfully", history);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAlerts,
  getSingleAlert,
  getHouseholdAlerts,
  generateAlerts,
  markAsRead,
  markAsUnread,
  getPreferences,
  patchPreferences,
  getHistory
};
