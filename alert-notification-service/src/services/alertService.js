const Alert = require("../models/Alert");
const { getInventoryItemsByHousehold } = require("./inventoryService");
const { sendEmailMock } = require("./emailMockService");
const { getOrCreatePreference } = require("./notificationPreferenceService");
const {
  calculateDaysUntilExpiry,
  buildExpiryWindow,
  buildExpirySeverity,
  buildAlertMessage,
  formatGeneratedOn
} = require("../utils/alertHelpers");
const { createError } = require("../utils/apiResponse");

const normalizeItem = (item) => {
  return {
    id: item._id || item.id || item.itemId,
    name: item.name,
    quantity: Number(item.quantity ?? 0),
    minThreshold: Number(item.minThreshold ?? 0),
    expiryDate: item.expiryDate ? new Date(item.expiryDate) : null
  };
};

const mapItemToCandidates = (item, householdId, generatedOn) => {
  const normalized = normalizeItem(item);
  const candidates = [];

  if (!normalized.id || !normalized.name) {
    return candidates;
  }

  const daysUntilExpiry = calculateDaysUntilExpiry(normalized.expiryDate);
  const expiryWindow = buildExpiryWindow(daysUntilExpiry);

  if (expiryWindow) {
    candidates.push({
      householdId,
      itemId: String(normalized.id),
      itemName: normalized.name,
      type: "EXPIRY",
      window: expiryWindow,
      severity: buildExpirySeverity(daysUntilExpiry),
      message: buildAlertMessage({
        itemName: normalized.name,
        type: "EXPIRY",
        daysUntilExpiry
      }),
      generatedOn,
      metadata: {
        expiryDate: normalized.expiryDate,
        daysUntilExpiry
      }
    });
  }

  if (normalized.quantity <= normalized.minThreshold) {
    candidates.push({
      householdId,
      itemId: String(normalized.id),
      itemName: normalized.name,
      type: "LOW_STOCK",
      window: "LOW_STOCK",
      severity: normalized.quantity === 0 ? "high" : "medium",
      message: buildAlertMessage({
        itemName: normalized.name,
        type: "LOW_STOCK",
        quantity: normalized.quantity,
        minThreshold: normalized.minThreshold
      }),
      generatedOn,
      metadata: {
        quantity: normalized.quantity,
        minThreshold: normalized.minThreshold
      }
    });
  }

  return candidates;
};

const filterCandidatesByPreference = (candidates, preference) => {
  return candidates.filter((candidate) => {
    if (candidate.type === "EXPIRY" && !preference.enableExpiryAlerts) {
      return false;
    }
    if (candidate.type === "LOW_STOCK" && !preference.enableLowStockAlerts) {
      return false;
    }
    return true;
  });
};

const createAlertIfNotExists = async (candidate) => {
  const existing = await Alert.findOne({
    householdId: candidate.householdId,
    itemId: candidate.itemId,
    type: candidate.type,
    window: candidate.window,
    generatedOn: candidate.generatedOn
  });

  if (existing) {
    return {
      created: false,
      alert: existing
    };
  }

  const alert = await Alert.create(candidate);
  return {
    created: true,
    alert
  };
};

const dispatchEmailMockIfEnabled = async (preference, alerts) => {
  if (!preference.enableEmailMock || !preference.emailRecipients.length || !alerts.length) {
    return;
  }

  const body = alerts.map((alert) => `- ${alert.message}`).join("\n");
  await sendEmailMock({
    recipients: preference.emailRecipients,
    subject: "HomeStock Alert Summary",
    body
  });

  const alertIds = alerts.map((alert) => alert._id);
  await Alert.updateMany({ _id: { $in: alertIds } }, { $set: { isEmailSent: true } });
};

const generateAlertsForHousehold = async (householdId) => {
  if (!householdId) {
    throw createError("householdId is required", 400);
  }

  const generatedOn = formatGeneratedOn();
  const preference = await getOrCreatePreference(householdId);
  const items = await getInventoryItemsByHousehold(householdId);

  const candidates = items.flatMap((item) =>
    mapItemToCandidates(item, householdId, generatedOn)
  );

  const filteredCandidates = filterCandidatesByPreference(candidates, preference);
  const results = [];
  const createdAlerts = [];

  for (const candidate of filteredCandidates) {
    const result = await createAlertIfNotExists(candidate);
    results.push(result);
    if (result.created) {
      createdAlerts.push(result.alert);
    }
  }

  await dispatchEmailMockIfEnabled(preference, createdAlerts);

  return {
    generatedCount: createdAlerts.length,
    duplicateCount: results.length - createdAlerts.length,
    alerts: createdAlerts
  };
};

const getAllAlerts = async (filters = {}) => {
  const query = {};

  if (filters.householdId) {
    query.householdId = filters.householdId;
  }

  if (filters.isRead !== undefined) {
    query.isRead = filters.isRead;
  }

  if (filters.severity) {
    query.severity = filters.severity;
  }

  if (filters.type) {
    query.type = filters.type;
  }

  return Alert.find(query).sort({ createdAt: -1 });
};

const getAlertById = async (id) => {
  const alert = await Alert.findById(id);
  if (!alert) {
    throw createError("Alert not found", 404);
  }
  return alert;
};

const getAlertsByHousehold = async (householdId, filters = {}) => {
  const query = { householdId };

  if (filters.isRead !== undefined) {
    query.isRead = filters.isRead;
  }

  if (filters.severity) {
    query.severity = filters.severity;
  }

  if (filters.type) {
    query.type = filters.type;
  }

  return Alert.find(query).sort({ createdAt: -1 });
};

const markAlertReadState = async (id, isRead) => {
  const alert = await Alert.findByIdAndUpdate(
    id,
    { $set: { isRead } },
    { new: true }
  );

  if (!alert) {
    throw createError("Alert not found", 404);
  }

  return alert;
};

const getAlertHistory = async (householdId) => {
  return Alert.find({ householdId }).sort({ createdAt: -1 });
};

module.exports = {
  generateAlertsForHousehold,
  getAllAlerts,
  getAlertById,
  getAlertsByHousehold,
  markAlertReadState,
  getAlertHistory
};
