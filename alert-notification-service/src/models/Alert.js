const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    householdId: {
      type: String,
      required: true,
      index: true
    },
    itemId: {
      type: String,
      required: true,
      index: true
    },
    itemName: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ["EXPIRY", "LOW_STOCK"],
      required: true
    },
    window: {
      type: String,
      enum: ["EXPIRED_TODAY", "EXPIRING_IN_7_DAYS", "EXPIRING_IN_3_DAYS", "LOW_STOCK"],
      required: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      required: true
    },
    isRead: {
      type: Boolean,
      default: false
    },
    isEmailSent: {
      type: Boolean,
      default: false
    },
    generatedOn: {
      type: String,
      required: true,
      index: true
    },
    metadata: {
      quantity: Number,
      minThreshold: Number,
      expiryDate: Date,
      daysUntilExpiry: Number
    }
  },
  {
    timestamps: true
  }
);

alertSchema.index(
  { householdId: 1, itemId: 1, type: 1, window: 1, generatedOn: 1 },
  { unique: true }
);

module.exports = mongoose.model("Alert", alertSchema);
