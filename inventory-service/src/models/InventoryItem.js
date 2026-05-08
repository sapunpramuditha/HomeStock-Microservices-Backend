const mongoose = require("mongoose");

const inventoryItemSchema = new mongoose.Schema(
  {
    householdId: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true
    },
    unit: {
      type: String,
      enum: ["kg", "g", "l", "ml", "pcs"],
      default: "pcs"
    },
    minThreshold: {
      type: Number,
      default: 1
    },
    expiryDate: {
      type: Date
    },
    status: {
      type: String,
      enum: ["normal", "low_stock", "expired", "expiring_soon"],
      default: "normal"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("InventoryItem", inventoryItemSchema);