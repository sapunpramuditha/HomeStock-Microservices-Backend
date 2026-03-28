const NotificationPreference = require("../models/NotificationPreference");

const pickAllowedPreferenceFields = (payload = {}) => {
  const allowedFields = [
    "enableExpiryAlerts",
    "enableLowStockAlerts",
    "enableEmailMock",
    "emailRecipients"
  ];

  return allowedFields.reduce((result, field) => {
    if (payload[field] !== undefined) {
      result[field] = payload[field];
    }
    return result;
  }, {});
};

const getOrCreatePreference = async (householdId) => {
  let preference = await NotificationPreference.findOne({ householdId });

  if (!preference) {
    preference = await NotificationPreference.create({ householdId });
  }

  return preference;
};

const updatePreference = async (householdId, payload) => {
  const updates = pickAllowedPreferenceFields(payload);

  const preference = await NotificationPreference.findOneAndUpdate(
    { householdId },
    { $set: updates },
    {
      new: true,
      upsert: true,
      runValidators: true
    }
  );

  return preference;
};

module.exports = {
  getOrCreatePreference,
  updatePreference
};
