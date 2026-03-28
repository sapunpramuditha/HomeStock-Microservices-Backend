const mongoose = require("mongoose");

const shoppingListItemSchema = new mongoose.Schema(
  {
    householdId: {
      type: String,
      required: true,
      index: true
    },
    itemId: {
      type: String,
      default: null,
      index: true
    },
    itemName: {
      type: String,
      required: true,
      trim: true
    },
    normalizedItemName: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    category: {
      type: String,
      default: "Uncategorized",
      trim: true
    },
    unit: {
      type: String,
      default: "unit",
      trim: true
    },
    requestedQuantity: {
      type: Number,
      required: true,
      min: 1
    },
    suggestedRestockQuantity: {
      type: Number,
      required: true,
      min: 1
    },
    currentQuantity: {
      type: Number,
      default: 0
    },
    minThreshold: {
      type: Number,
      default: 0
    },
    priorityScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    priorityLevel: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      required: true
    },
    status: {
      type: String,
      enum: ["pending", "purchased"],
      default: "pending",
      index: true
    },
    source: {
      type: String,
      enum: ["manual", "auto"],
      required: true
    },
    reasons: {
      type: [String],
      default: []
    },
    suggestion: {
      type: String,
      default: ""
    },
    notes: {
      type: String,
      default: "",
      trim: true
    },
    generatedAt: {
      type: Date,
      default: null
    },
    purchasedAt: {
      type: Date,
      default: null
    },
    lastSuggestedAt: {
      type: Date,
      default: Date.now
    },
    metadata: {
      expiryDate: Date,
      daysUntilExpiry: Number,
      estimatedRunOutDays: Number,
      averagePurchaseIntervalDays: Number
    }
  },
  {
    timestamps: true
  }
);

shoppingListItemSchema.index({
  householdId: 1,
  normalizedItemName: 1,
  status: 1
});

module.exports = mongoose.model("ShoppingListItem", shoppingListItemSchema);
