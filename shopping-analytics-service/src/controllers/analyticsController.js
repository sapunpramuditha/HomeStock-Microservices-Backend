const { getAnalyticsByHousehold } = require("../services/analyticsService");
const { sendSuccess } = require("../utils/apiResponse");

const getAnalytics = async (req, res, next) => {
  try {
    const analytics = await getAnalyticsByHousehold(req.params.householdId);
    return sendSuccess(res, "Analytics retrieved successfully", analytics);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAnalytics
};
