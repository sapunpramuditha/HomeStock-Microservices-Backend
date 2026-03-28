const ShoppingListItem = require("../models/ShoppingListItem");
const { getInventoryItemsByHousehold } = require("./inventoryService");
const {
  normalizeName,
  differenceInDays,
  average
} = require("../utils/shoppingListHelpers");
const { createError } = require("../utils/apiResponse");

const getExpiredInventoryInsights = (items) => {
  const today = new Date();
  const expiredItems = items.filter((item) => {
    if (!item.expiryDate) {
      return false;
    }
    return differenceInDays(new Date(item.expiryDate), today) < 0;
  });

  const wastedCategories = expiredItems.reduce((accumulator, item) => {
    const category = item.category || "Uncategorized";
    accumulator[category] = (accumulator[category] || 0) + 1;
    return accumulator;
  }, {});

  const mostWastedCategoryEntry = Object.entries(wastedCategories).sort((first, second) => {
    return second[1] - first[1];
  })[0];

  return {
    totalExpiredItems: expiredItems.length,
    mostWastedCategory: mostWastedCategoryEntry
      ? {
          category: mostWastedCategoryEntry[0],
          count: mostWastedCategoryEntry[1]
        }
      : null
  };
};

const getRestockLeaders = (items) => {
  const restockedItemsMap = items
    .filter((item) => item.status === "purchased")
    .reduce((accumulator, item) => {
      const key = item.normalizedItemName || normalizeName(item.itemName);
      if (!accumulator[key]) {
        accumulator[key] = {
          itemName: item.itemName,
          purchaseCount: 0,
          totalQuantity: 0
        };
      }

      accumulator[key].purchaseCount += 1;
      accumulator[key].totalQuantity += item.requestedQuantity;
      return accumulator;
    }, {});

  return Object.values(restockedItemsMap)
    .sort((first, second) => {
      if (second.purchaseCount !== first.purchaseCount) {
        return second.purchaseCount - first.purchaseCount;
      }
      return second.totalQuantity - first.totalQuantity;
    })
    .slice(0, 5);
};

const getMonthlyFrequentlyNeededItems = (items) => {
  const monthlyStart = new Date();
  monthlyStart.setDate(1);
  monthlyStart.setHours(0, 0, 0, 0);

  const frequencyMap = items
    .filter((item) => item.purchasedAt && item.purchasedAt >= monthlyStart)
    .reduce((accumulator, item) => {
      const key = item.normalizedItemName || normalizeName(item.itemName);
      if (!accumulator[key]) {
        accumulator[key] = {
          itemName: item.itemName,
          count: 0
        };
      }

      accumulator[key].count += 1;
      return accumulator;
    }, {});

  return Object.values(frequencyMap)
    .filter((item) => item.count >= 2)
    .sort((first, second) => second.count - first.count);
};

const buildRecommendationEngine = (inventoryItems, purchasedItems) => {
  const recommendations = [];

  const purchaseGroups = purchasedItems.reduce((accumulator, item) => {
    const key = item.normalizedItemName || normalizeName(item.itemName);
    if (!accumulator[key]) {
      accumulator[key] = [];
    }

    accumulator[key].push(item);
    return accumulator;
  }, {});

  Object.entries(purchaseGroups).forEach(([normalizedItemName, items]) => {
    const sorted = items
      .filter((item) => item.purchasedAt)
      .sort((first, second) => first.purchasedAt - second.purchasedAt);

    if (sorted.length < 2) {
      return;
    }

    const intervals = [];
    for (let index = 1; index < sorted.length; index += 1) {
      intervals.push(differenceInDays(sorted[index].purchasedAt, sorted[index - 1].purchasedAt));
    }

    const averageInterval = average(intervals);
    if (averageInterval && averageInterval <= 14) {
      recommendations.push(`${sorted[0].itemName} runs out every ${Math.round(averageInterval)} days`);
    }

    const inventoryMatch = inventoryItems.find(
      (inventoryItem) => normalizeName(inventoryItem.name) === normalizedItemName
    );

    if (inventoryMatch && Number(inventoryMatch.quantity ?? 0) <= Number(inventoryMatch.minThreshold ?? 0)) {
      recommendations.push(`${inventoryMatch.name} should be restocked this week`);
    }
  });

  inventoryItems.forEach((item) => {
    const quantity = Number(item.quantity ?? 0);
    const minThreshold = Number(item.minThreshold ?? 0);
    if (quantity <= minThreshold) {
      const message = `${item.name} should be restocked this week`;
      if (!recommendations.includes(message)) {
        recommendations.push(message);
      }
    }
  });

  return recommendations.slice(0, 6);
};

const getAnalyticsByHousehold = async (householdId) => {
  if (!householdId) {
    throw createError("householdId is required", 400);
  }

  const [inventoryItems, shoppingListItems] = await Promise.all([
    getInventoryItemsByHousehold(householdId),
    ShoppingListItem.find({ householdId }).sort({ createdAt: -1 })
  ]);

  const expiredInsights = getExpiredInventoryInsights(inventoryItems);
  const mostRestockedItems = getRestockLeaders(shoppingListItems);
  const monthlyFrequentlyNeededItems = getMonthlyFrequentlyNeededItems(shoppingListItems);
  const recommendationEngine = buildRecommendationEngine(
    inventoryItems,
    shoppingListItems.filter((item) => item.status === "purchased")
  );

  return {
    householdId,
    summary: {
      totalExpiredItems: expiredInsights.totalExpiredItems,
      mostWastedCategory: expiredInsights.mostWastedCategory,
      shoppingListItemCount: shoppingListItems.length,
      pendingShoppingItems: shoppingListItems.filter((item) => item.status === "pending").length
    },
    mostRestockedItems,
    monthlyFrequentlyNeededItems,
    recommendations: recommendationEngine
  };
};

module.exports = {
  getAnalyticsByHousehold
};
