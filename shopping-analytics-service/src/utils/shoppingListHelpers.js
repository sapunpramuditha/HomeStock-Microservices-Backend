const normalizeName = (value = "") => value.trim().toLowerCase();

const startOfDay = (value) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

const differenceInDays = (first, second) => {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  return Math.round((startOfDay(first) - startOfDay(second)) / millisecondsPerDay);
};

const average = (values) => {
  if (!values.length) {
    return null;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
};

const calculatePriorityScore = ({
  quantity,
  minThreshold,
  daysUntilExpiry,
  recurringIntervalDays,
  monthlyFrequency
}) => {
  let score = 20;

  if (quantity <= 0) {
    score += 35;
  } else if (quantity <= minThreshold) {
    score += 22;
  }

  if (minThreshold > 0) {
    const deficit = Math.max(minThreshold - quantity, 0);
    score += Math.min(20, deficit * 5);
  }

  if (daysUntilExpiry !== null && daysUntilExpiry !== undefined) {
    if (daysUntilExpiry < 0) {
      score += 30;
    } else if (daysUntilExpiry <= 2) {
      score += 18;
    } else if (daysUntilExpiry <= 7) {
      score += 10;
    }
  }

  if (recurringIntervalDays !== null && recurringIntervalDays !== undefined) {
    if (recurringIntervalDays <= 7) {
      score += 12;
    } else if (recurringIntervalDays <= 14) {
      score += 6;
    }
  }

  if (monthlyFrequency >= 3) {
    score += 10;
  } else if (monthlyFrequency === 2) {
    score += 5;
  }

  return Math.min(100, Math.max(0, Math.round(score)));
};

const buildPriorityLevel = (score) => {
  if (score >= 85) {
    return "critical";
  }
  if (score >= 65) {
    return "high";
  }
  if (score >= 40) {
    return "medium";
  }
  return "low";
};

const suggestRestockQuantity = ({
  quantity,
  minThreshold,
  monthlyFrequency,
  recentPurchaseAverage
}) => {
  const thresholdGap = Math.max(minThreshold - quantity, 0);
  const demandBuffer = Math.max(monthlyFrequency, Math.round(recentPurchaseAverage || 0));
  const suggestion = thresholdGap + Math.max(1, demandBuffer);
  return Math.max(1, suggestion);
};

const buildReasons = ({ quantity, minThreshold, daysUntilExpiry, monthlyFrequency }) => {
  const reasons = [];

  if (quantity <= minThreshold) {
    reasons.push("LOW_STOCK");
  }

  if (daysUntilExpiry !== null && daysUntilExpiry !== undefined && daysUntilExpiry < 0) {
    reasons.push("EXPIRED_ITEM_REPLACEMENT");
  }

  if (monthlyFrequency >= 2) {
    reasons.push("FREQUENTLY_NEEDED");
  }

  return reasons.length ? reasons : ["MANUAL"];
};

const buildSuggestionMessage = ({
  itemName,
  recurringIntervalDays,
  quantity,
  minThreshold,
  daysUntilExpiry
}) => {
  if (recurringIntervalDays && recurringIntervalDays <= 14) {
    return `${itemName} runs out about every ${Math.round(recurringIntervalDays)} days`;
  }

  if (quantity <= minThreshold) {
    return `${itemName} should be restocked this week`;
  }

  if (daysUntilExpiry !== null && daysUntilExpiry !== undefined && daysUntilExpiry < 0) {
    return `${itemName} has expired and should be replaced`;
  }

  return `${itemName} is recommended for your next shopping trip`;
};

module.exports = {
  normalizeName,
  differenceInDays,
  average,
  calculatePriorityScore,
  buildPriorityLevel,
  suggestRestockQuantity,
  buildReasons,
  buildSuggestionMessage
};
