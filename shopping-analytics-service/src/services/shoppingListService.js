const ShoppingListItem = require("../models/ShoppingListItem");
const { getInventoryItemsByHousehold } = require("./inventoryService");
const {
  normalizeName,
  differenceInDays,
  average,
  calculatePriorityScore,
  buildPriorityLevel,
  suggestRestockQuantity,
  buildReasons,
  buildSuggestionMessage
} = require("../utils/shoppingListHelpers");
const { createError } = require("../utils/apiResponse");

const normalizeInventoryItem = (item) => {
  const expiryDate = item.expiryDate ? new Date(item.expiryDate) : null;
  const today = new Date();
  const daysUntilExpiry = expiryDate ? differenceInDays(expiryDate, today) : null;

  return {
    itemId: String(item._id || item.id || item.itemId || ""),
    itemName: item.name,
    normalizedItemName: normalizeName(item.name),
    category: item.category || "Uncategorized",
    unit: item.unit || "unit",
    quantity: Number(item.quantity ?? 0),
    minThreshold: Number(item.minThreshold ?? 0),
    expiryDate,
    daysUntilExpiry
  };
};

const getPurchaseHistoryInsights = async (householdId, normalizedItemName) => {
  const history = await ShoppingListItem.find({
    householdId,
    normalizedItemName,
    status: "purchased",
    purchasedAt: { $ne: null }
  }).sort({ purchasedAt: 1 });

  const monthlyStart = new Date();
  monthlyStart.setDate(1);
  monthlyStart.setHours(0, 0, 0, 0);

  const purchasedIntervals = [];
  for (let index = 1; index < history.length; index += 1) {
    purchasedIntervals.push(
      differenceInDays(history[index].purchasedAt, history[index - 1].purchasedAt)
    );
  }

  const monthlyFrequency = history.filter((entry) => entry.purchasedAt >= monthlyStart).length;
  const recentPurchaseAverage = average(history.map((entry) => entry.requestedQuantity));

  return {
    monthlyFrequency,
    recurringIntervalDays: average(purchasedIntervals),
    recentPurchaseAverage
  };
};

const buildShoppingItemPayload = async ({
  householdId,
  item,
  source,
  requestedQuantity,
  notes
}) => {
  const insights = await getPurchaseHistoryInsights(householdId, item.normalizedItemName);
  const reasons = buildReasons({
    quantity: item.quantity,
    minThreshold: item.minThreshold,
    daysUntilExpiry: item.daysUntilExpiry,
    monthlyFrequency: insights.monthlyFrequency
  });
  const suggestedRestockQuantity = suggestRestockQuantity({
    quantity: item.quantity,
    minThreshold: item.minThreshold,
    monthlyFrequency: insights.monthlyFrequency,
    recentPurchaseAverage: insights.recentPurchaseAverage
  });
  const finalRequestedQuantity = Math.max(
    1,
    Number(requestedQuantity ?? suggestedRestockQuantity)
  );
  const priorityScore = calculatePriorityScore({
    quantity: item.quantity,
    minThreshold: item.minThreshold,
    daysUntilExpiry: item.daysUntilExpiry,
    recurringIntervalDays: insights.recurringIntervalDays,
    monthlyFrequency: insights.monthlyFrequency
  });

  return {
    householdId,
    itemId: item.itemId || null,
    itemName: item.itemName,
    normalizedItemName: item.normalizedItemName,
    category: item.category,
    unit: item.unit,
    requestedQuantity: finalRequestedQuantity,
    suggestedRestockQuantity,
    currentQuantity: item.quantity,
    minThreshold: item.minThreshold,
    priorityScore,
    priorityLevel: buildPriorityLevel(priorityScore),
    source,
    reasons,
    suggestion: buildSuggestionMessage({
      itemName: item.itemName,
      recurringIntervalDays: insights.recurringIntervalDays,
      quantity: item.quantity,
      minThreshold: item.minThreshold,
      daysUntilExpiry: item.daysUntilExpiry
    }),
    notes: notes || "",
    generatedAt: source === "auto" ? new Date() : null,
    lastSuggestedAt: new Date(),
    metadata: {
      expiryDate: item.expiryDate,
      daysUntilExpiry: item.daysUntilExpiry,
      estimatedRunOutDays: insights.recurringIntervalDays,
      averagePurchaseIntervalDays: insights.recurringIntervalDays
    }
  };
};

const createShoppingListItem = async (payload) => {
  if (!payload.householdId || !payload.itemName) {
    throw createError("householdId and itemName are required", 400);
  }

  const manualItem = {
    itemId: payload.itemId ? String(payload.itemId) : null,
    itemName: payload.itemName,
    normalizedItemName: normalizeName(payload.itemName),
    category: payload.category || "Uncategorized",
    unit: payload.unit || "unit",
    quantity: Number(payload.currentQuantity ?? 0),
    minThreshold: Number(payload.minThreshold ?? 0),
    expiryDate: payload.expiryDate ? new Date(payload.expiryDate) : null,
    daysUntilExpiry: payload.expiryDate
      ? differenceInDays(new Date(payload.expiryDate), new Date())
      : null
  };

  const document = await ShoppingListItem.create(
    await buildShoppingItemPayload({
      householdId: payload.householdId,
      item: manualItem,
      source: "manual",
      requestedQuantity: payload.requestedQuantity,
      notes: payload.notes
    })
  );

  return document;
};

const getShoppingListByHousehold = async (householdId) => {
  if (!householdId) {
    throw createError("householdId is required", 400);
  }

  const items = await ShoppingListItem.find({ householdId }).sort({
    status: 1,
    priorityScore: -1,
    updatedAt: -1
  });

  const pendingCount = items.filter((item) => item.status === "pending").length;
  const purchasedCount = items.length - pendingCount;

  return {
    summary: {
      totalItems: items.length,
      pendingCount,
      purchasedCount
    },
    items
  };
};

const upsertAutoGeneratedItem = async (payload) => {
  const existing = await ShoppingListItem.findOne({
    householdId: payload.householdId,
    normalizedItemName: payload.normalizedItemName,
    status: "pending"
  });

  if (!existing) {
    return ShoppingListItem.create(payload);
  }

  existing.itemId = payload.itemId;
  existing.itemName = payload.itemName;
  existing.category = payload.category;
  existing.unit = payload.unit;
  existing.requestedQuantity = Math.max(existing.requestedQuantity, payload.requestedQuantity);
  existing.suggestedRestockQuantity = payload.suggestedRestockQuantity;
  existing.currentQuantity = payload.currentQuantity;
  existing.minThreshold = payload.minThreshold;
  existing.priorityScore = payload.priorityScore;
  existing.priorityLevel = payload.priorityLevel;
  existing.reasons = Array.from(new Set([...existing.reasons, ...payload.reasons]));
  existing.suggestion = payload.suggestion;
  existing.source = "auto";
  existing.generatedAt = new Date();
  existing.lastSuggestedAt = new Date();
  existing.metadata = payload.metadata;

  await existing.save();
  return existing;
};

const autoGenerateShoppingList = async (householdId) => {
  if (!householdId) {
    throw createError("householdId is required", 400);
  }

  const inventoryItems = await getInventoryItemsByHousehold(householdId);
  const candidates = inventoryItems
    .map(normalizeInventoryItem)
    .filter(
      (item) =>
        item.itemName &&
        (item.quantity <= item.minThreshold ||
          (item.daysUntilExpiry !== null && item.daysUntilExpiry < 0))
    );

  const generatedItems = [];
  for (const item of candidates) {
    const payload = await buildShoppingItemPayload({
      householdId,
      item,
      source: "auto"
    });
    const savedItem = await upsertAutoGeneratedItem(payload);
    generatedItems.push(savedItem);
  }

  return {
    generatedCount: generatedItems.length,
    items: generatedItems
  };
};

const updateShoppingListItem = async (id, payload) => {
  const item = await ShoppingListItem.findById(id);

  if (!item) {
    throw createError("Shopping list item not found", 404);
  }

  if (payload.requestedQuantity !== undefined) {
    item.requestedQuantity = Math.max(1, Number(payload.requestedQuantity));
  }

  if (payload.notes !== undefined) {
    item.notes = payload.notes;
  }

  if (payload.status !== undefined) {
    item.status = payload.status;
    item.purchasedAt = payload.status === "purchased" ? new Date() : null;
  }

  if (payload.currentQuantity !== undefined) {
    item.currentQuantity = Number(payload.currentQuantity);
  }

  if (payload.minThreshold !== undefined) {
    item.minThreshold = Number(payload.minThreshold);
  }

  await item.save();
  return item;
};

const deleteShoppingListItem = async (id) => {
  const deleted = await ShoppingListItem.findByIdAndDelete(id);

  if (!deleted) {
    throw createError("Shopping list item not found", 404);
  }

  return deleted;
};

module.exports = {
  createShoppingListItem,
  getShoppingListByHousehold,
  autoGenerateShoppingList,
  updateShoppingListItem,
  deleteShoppingListItem
};
