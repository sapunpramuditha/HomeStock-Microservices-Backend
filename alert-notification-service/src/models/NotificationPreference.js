const mongoose = require("mongoose");

const notificationPreferenceSchema = new mongoose.Schema(
  {
    householdId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    enableExpiryAlerts: {
      type: Boolean,
      default: true
    },
    enableLowStockAlerts: {
      type: Boolean,
      default: true
    },
    enableEmailMock: {
      type: Boolean,
      default: false
    },
    emailRecipients: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("NotificationPreference", notificationPreferenceSchema);
