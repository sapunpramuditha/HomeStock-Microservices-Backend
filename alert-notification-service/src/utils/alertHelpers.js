const startOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const formatGeneratedOn = (date = new Date()) => {
  return date.toISOString().split("T")[0];
};

const calculateDaysUntilExpiry = (expiryDate) => {
  if (!expiryDate) {
    return null;
  }

  const today = startOfToday();
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);

  return Math.round((expiry - today) / (1000 * 60 * 60 * 24));
};

const buildExpiryWindow = (daysUntilExpiry) => {
  if (daysUntilExpiry === 0) {
    return "EXPIRED_TODAY";
  }
  if (daysUntilExpiry === 3) {
    return "EXPIRING_IN_3_DAYS";
  }
  if (daysUntilExpiry === 7) {
    return "EXPIRING_IN_7_DAYS";
  }
  return null;
};

const buildExpirySeverity = (daysUntilExpiry) => {
  if (daysUntilExpiry === 0) {
    return "high";
  }
  if (daysUntilExpiry === 3) {
    return "medium";
  }
  return "low";
};

const buildAlertMessage = ({ itemName, type, quantity, minThreshold, daysUntilExpiry }) => {
  if (type === "LOW_STOCK") {
    return `${itemName} is low in stock. Remaining quantity is ${quantity}, below the minimum threshold of ${minThreshold}.`;
  }
  if (daysUntilExpiry === 0) {
    return `${itemName} expires today. Please use or replace it immediately.`;
  }
  return `${itemName} will expire in ${daysUntilExpiry} day(s).`;
};

module.exports = {
  calculateDaysUntilExpiry,
  buildExpiryWindow,
  buildExpirySeverity,
  buildAlertMessage,
  formatGeneratedOn
};
