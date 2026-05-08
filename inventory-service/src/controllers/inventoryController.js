const InventoryItem = require("../models/InventoryItem");
const ConsumptionLog = require("../models/ConsumptionLog");

const calculateStatus = (item) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const sevenDaysLater = new Date(today);
  sevenDaysLater.setDate(today.getDate() + 7);

  if (item.expiryDate) {
    const expiry = new Date(item.expiryDate);
    expiry.setHours(0, 0, 0, 0);

    if (expiry < today) {
      return "expired";
    }

    if (expiry <= sevenDaysLater) {
      return "expiring_soon";
    }
  }

  if (typeof item.quantity === "number" && item.quantity <= item.minThreshold) {
    return "low_stock";
  }

  return "normal";
};

// Create item
const createItem = async (req, res, next) => {
  try {
    const itemData = { ...req.body };
    itemData.status = calculateStatus(itemData);

    const item = await InventoryItem.create(itemData);

    res.status(201).json({
      success: true,
      message: "Item created successfully",
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// Get all items with optional filters
const getAllItems = async (req, res, next) => {
  try {
    const { category, status, householdId } = req.query;
    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (status) {
      filter.status = status;
    }

    if (householdId) {
      filter.householdId = householdId;
    }

    const items = await InventoryItem.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Items retrieved successfully",
      data: items
    });
  } catch (error) {
    next(error);
  }
};

// Get item by ID
const getItemById = async (req, res, next) => {
  try {
    const item = await InventoryItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Item retrieved successfully",
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// Get items by household
const getItemsByHousehold = async (req, res, next) => {
  try {
    const items = await InventoryItem.find({
      householdId: req.params.householdId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Household items retrieved successfully",
      data: items
    });
  } catch (error) {
    next(error);
  }
};

// Update item
const updateItem = async (req, res, next) => {
  try {
    const existingItem = await InventoryItem.findById(req.params.id);

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found"
      });
    }

    const previousQuantity = existingItem.quantity;

    const updatedData = {
      ...existingItem.toObject(),
      ...req.body
    };

    // remove fields that should not be manually overwritten
    delete updatedData._id;
    delete updatedData.createdAt;
    delete updatedData.updatedAt;
    delete updatedData.__v;

    updatedData.status = calculateStatus(updatedData);

    const updatedItem = await InventoryItem.findByIdAndUpdate(
      req.params.id,
      updatedData,
      {
        new: true,
        runValidators: true
      }
    );

    // Save consumption log only if quantity decreased
    if (
      typeof req.body.quantity === "number" &&
      req.body.quantity < previousQuantity
    ) {
      await ConsumptionLog.create({
        itemId: existingItem._id,
        householdId: existingItem.householdId,
        itemName: existingItem.name,
        category: existingItem.category,
        unit: existingItem.unit,
        previousQuantity,
        newQuantity: req.body.quantity,
        consumedAmount: previousQuantity - req.body.quantity
      });
    }

    res.status(200).json({
      success: true,
      message: "Item updated successfully",
      data: updatedItem
    });
  } catch (error) {
    next(error);
  }
};

// Delete item
const deleteItem = async (req, res, next) => {
  try {
    const deletedItem = await InventoryItem.findByIdAndDelete(req.params.id);

    if (!deletedItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Item deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

// Bulk import items
const bulkImportItems = async (req, res, next) => {
  try {
    const items = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Request body must be a non-empty array"
      });
    }

    const preparedItems = items.map((item) => ({
      ...item,
      status: calculateStatus(item)
    }));

    const insertedItems = await InventoryItem.insertMany(preparedItems, {
      ordered: true
    });

    res.status(201).json({
      success: true,
      message: "Items imported successfully",
      data: insertedItems
    });
  } catch (error) {
    next(error);
  }
};

// Inventory summary by household
const getInventorySummary = async (req, res, next) => {
  try {
    const householdId = req.params.householdId;
    const items = await InventoryItem.find({ householdId });

    const summary = {
      householdId,
      totalItems: items.length,
      lowStock: items.filter((item) => item.status === "low_stock").length,
      expired: items.filter((item) => item.status === "expired").length,
      expiringSoon: items.filter((item) => item.status === "expiring_soon").length,
      normal: items.filter((item) => item.status === "normal").length,
      categories: {}
    };

    items.forEach((item) => {
      summary.categories[item.category] =
        (summary.categories[item.category] || 0) + 1;
    });

    res.status(200).json({
      success: true,
      message: "Inventory summary retrieved successfully",
      data: summary
    });
  } catch (error) {
    next(error);
  }
};

// Consumption trends by household
const getConsumptionTrends = async (req, res, next) => {
  try {
    const householdId = req.params.householdId;

    const logs = await ConsumptionLog.find({ householdId }).sort({ createdAt: -1 });

    const summary = {};

    logs.forEach((log) => {
      if (!summary[log.itemName]) {
        summary[log.itemName] = {
          itemName: log.itemName,
          category: log.category,
          unit: log.unit,
          totalConsumed: 0,
          updatesCount: 0,
          latestQuantity: log.newQuantity
        };
      }

      summary[log.itemName].totalConsumed += log.consumedAmount;
      summary[log.itemName].updatesCount += 1;
    });

    res.status(200).json({
      success: true,
      message: "Consumption trends retrieved successfully",
      data: Object.values(summary),
      logs
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createItem,
  getAllItems,
  getItemById,
  getItemsByHousehold,
  updateItem,
  deleteItem,
  bulkImportItems,
  getInventorySummary,
  getConsumptionTrends
};